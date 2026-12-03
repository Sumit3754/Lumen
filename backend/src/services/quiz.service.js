'use strict';

/**
 * quiz.service.js
 *
 * End-of-module quizzes and quiz history.
 *
 *   startModuleQuiz  — Gemini writes a NEW quiz from the module's lessons each time
 *                      (recent questions are sent so it does not repeat them).
 *                      Correct answers stay server-side in checkin_sessions.
 *   submitModuleQuiz — scores it, updates every skill the module teaches, saves the
 *                      attempt permanently in quiz_attempts, and updates module progress.
 *   getQuizHistory / getQuizAttempt — the learner's permanent quiz record.
 */

const crypto              = require('crypto');
const llm                 = require('./llm');
const lessonsRepo         = require('../db/repositories/lessons.repo');
const skillsRepo          = require('../db/repositories/skills.repo');
const skillStateRepo      = require('../db/repositories/skillState.repo');
const modulesRepo         = require('../db/repositories/modules.repo');
const checkinSessionsRepo = require('../db/repositories/checkinSessions.repo');
const quizAttemptsRepo    = require('../db/repositories/quizAttempts.repo');
const { loadLearner, getUnlockedModule, syncModuleProgress } = require('./course.service');
const { buildModuleQuizPrompt } = require('./llm/prompts/moduleQuiz.prompt');
const { parseCheckinResponse, fallbackFor } = require('./llm/prompts/checkin.prompt');
const { getRules }        = require('../config/rules');
const { BadRequestError, NotFoundError, AppError } = require('../lib/errors');

// ─── Shared helpers ───────────────────────────────────────────────────────────

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Question texts from the learner's most recent attempts, so the LLM avoids repeats.
 */
async function recentQuestionTexts(learnerId, filter) {
  const { avoidRecentAttempts } = getRules().course;
  const attempts = await quizAttemptsRepo.findByLearnerId(learnerId, {
    ...filter,
    limit: avoidRecentAttempts,
    withReview: true,
  });
  return attempts.flatMap((a) => (a.review ?? []).map((r) => r.question)).filter(Boolean);
}

/**
 * Score answers against stored questions and build the review list.
 */
function scoreAnswers(questions, answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new BadRequestError(`Expected ${questions.length} answers, got ${answers?.length ?? 0}.`);
  }

  const review = questions.map((q, i) => ({
    question:      q.question,
    options:       q.options,
    selectedIndex: answers[i],
    correctIndex:  q.correctIndex,
    isCorrect:     answers[i] === q.correctIndex,
    explanation:   q.explanation,
  }));
  const correctAnswers = review.filter((r) => r.isCorrect).length;
  const score = Math.round((correctAnswers / questions.length) * 100);
  return { review, correctAnswers, score };
}

/**
 * Apply the check-in proficiency rules to one skill. Creates the row if missing.
 * @returns {Promise<number>} the new proficiency
 */
async function applySkillDelta(learnerId, skillId, score) {
  const { highScoreCutoff, midScoreCutoff, highScore, midScore, lowScore } =
    getRules().checkin.proficiencyDelta;
  const delta = score >= highScoreCutoff ? highScore
              : score >= midScoreCutoff  ? midScore
              :                            lowScore;

  const existing = await skillStateRepo.findByLearnerAndSkillId(learnerId, skillId);
  const current  = existing ? Number(existing.proficiency) : 0;
  const next     = Math.round(Math.max(0, Math.min(1, current + delta)) * 100) / 100;
  const now      = new Date().toISOString();

  if (existing) {
    await skillStateRepo.updateProficiency(learnerId, skillId, { proficiency: next, last_assessed_at: now });
  } else {
    await skillStateRepo.upsertSkill({
      learner_id: learnerId, skill_id: skillId, proficiency: next, confidence: 0.5, last_assessed_at: now,
    });
  }
  return next;
}

// ─── Module quiz ──────────────────────────────────────────────────────────────

async function generateModuleQuestions({ learner, module, lessons, skills, avoidQuestions }) {
  const { quizQuestions } = getRules().course;
  const { minQuestions } = getRules().checkin;
  const prompt = buildModuleQuizPrompt({
    learner, module, lessons, skills, questionCount: quizQuestions, avoidQuestions,
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const parsed = parseCheckinResponse(await llm.generate(prompt));
      if (parsed && parsed.length >= minQuestions) {
        return { questions: parsed.slice(0, quizQuestions), source: 'gemini' };
      }
    } catch {
      // try again, then fall back
    }
  }

  // Built-in question bank for the module's skills
  const seen = new Set();
  const bank = skills
    .flatMap((s) => fallbackFor(s.code) ?? [])
    .filter((q) => !seen.has(q.question) && seen.add(q.question));

  if (!bank.length) {
    throw new AppError('The quiz generator is unavailable right now. Please try again in a minute.', 503);
  }
  return { questions: shuffle(bank).slice(0, quizQuestions), source: 'fallback' };
}

/**
 * Start a fresh module quiz. All lessons must be finished first.
 */
async function startModuleQuiz(learnerId, moduleId) {
  const learner = await loadLearner(learnerId);
  const { module } = await getUnlockedModule(learner, moduleId);

  if (module.lessonsCompleted < module.lessonsTotal) {
    throw new BadRequestError(
      `Finish all lessons first (${module.lessonsCompleted}/${module.lessonsTotal} done).`,
    );
  }

  const [lessons, allSkills, avoidQuestions] = await Promise.all([
    lessonsRepo.findByModuleId(moduleId),
    skillsRepo.findAll(),
    recentQuestionTexts(learnerId, { moduleId, kind: 'module' }),
  ]);
  const skills = allSkills.filter((s) => module.skillIds.includes(s.id));

  const { questions, source } = await generateModuleQuestions({
    learner, module, lessons, skills, avoidQuestions,
  });

  const sessionId = crypto.randomUUID();
  await checkinSessionsRepo.create({
    id:         sessionId,
    learner_id: learnerId,
    skill_id:   module.skillIds[0] ?? null,
    skill_code: module.code,
    module_id:  moduleId,
    kind:       'module',
    source,
    questions:  questions.map(({ question, options, correctIndex, explanation }) => ({
      question, options, correctIndex, explanation,
    })),
    expires_at: new Date(Date.now() + getRules().checkin.sessionTtlMs).toISOString(),
  });

  return {
    sessionId,
    moduleId,
    moduleName: module.name,
    source,
    passScore:  getRules().course.quizPassScore,
    questions:  questions.map(({ question, options }) => ({ question, options })),
  };
}

/**
 * Score a module quiz, update skills, save the attempt and module progress.
 */
async function submitModuleQuiz(learnerId, moduleId, sessionId, answers) {
  const learner = await loadLearner(learnerId);

  const session = await checkinSessionsRepo.findById(sessionId);
  if (!session) throw new BadRequestError('Invalid or expired quiz. Start a new one.');
  if (session.learner_id !== learnerId) throw new BadRequestError('Quiz does not belong to this learner.');
  if (session.kind !== 'module' || session.module_id !== moduleId) {
    throw new BadRequestError('Quiz does not match this module.');
  }

  const { module } = await getUnlockedModule(learner, moduleId);
  const { review, correctAnswers, score } = scoreAnswers(session.questions, answers);
  const { quizPassScore } = getRules().course;
  const passed = score >= quizPassScore;

  // Update every skill this module teaches
  const allSkills = await skillsRepo.findAll();
  const skills = allSkills.filter((s) => module.skillIds.includes(s.id));
  const skillUpdates = [];
  for (const skill of skills) {
    const proficiency = await applySkillDelta(learnerId, skill.id, score);
    skillUpdates.push({ skillId: skill.id, code: skill.code, name: skill.name, proficiency });
  }

  const attempt = await quizAttemptsRepo.create({
    learner_id:      learnerId,
    kind:            'module',
    module_id:       moduleId,
    skill_id:        null,
    title:           `${module.name} — module quiz`,
    score,
    correct_answers: correctAnswers,
    total_questions: review.length,
    passed,
    source:          session.source === 'fallback' ? 'fallback' : 'gemini',
    review,
  });

  await checkinSessionsRepo.deleteById(sessionId);

  const synced = await syncModuleProgress(learner, moduleId, {
    score,
    attemptsDelta: 1,
    timeDelta:     getRules().checkin.activityTimeMinutes,
  });

  return {
    attemptId:      attempt.id,
    score,
    correctAnswers,
    totalQuestions: review.length,
    passed,
    passScore:      quizPassScore,
    source:         attempt.source,
    review,
    skillUpdates,
    module:         synced?.module ?? null,
    signalsCreated: synced?.signalsCreated ?? [],
  };
}

// ─── History ──────────────────────────────────────────────────────────────────

/**
 * All quiz attempts for a learner (newest first) with summary stats.
 */
async function getQuizHistory(learnerId, { limit = 100 } = {}) {
  const attempts = await quizAttemptsRepo.findByLearnerId(learnerId, { limit });

  const scores = attempts.map((a) => a.score);
  return {
    stats: {
      totalAttempts: attempts.length,
      averageScore:  scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      bestScore:     scores.length ? Math.max(...scores) : null,
      passed:        attempts.filter((a) => a.passed).length,
      moduleQuizzes: attempts.filter((a) => a.kind === 'module').length,
      checkins:      attempts.filter((a) => a.kind === 'checkin').length,
    },
    attempts,
  };
}

/**
 * One attempt with the full question review. Only the owner may read it.
 */
async function getQuizAttempt(learnerId, attemptId) {
  const attempt = await quizAttemptsRepo.findById(attemptId);
  if (!attempt || attempt.learner_id !== learnerId) throw new NotFoundError('Quiz attempt not found');

  const module = attempt.module_id ? await modulesRepo.findById(attempt.module_id) : null;
  return { ...attempt, moduleName: module?.name ?? null };
}

module.exports = {
  startModuleQuiz,
  submitModuleQuiz,
  getQuizHistory,
  getQuizAttempt,
  // shared with checkin.service
  recentQuestionTexts,
  scoreAnswers,
  // exported for tests
  shuffle,
};
