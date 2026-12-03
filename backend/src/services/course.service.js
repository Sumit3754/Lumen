'use strict';

/**
 * course.service.js
 *
 * Student-facing course structure: program → modules → lessons (+ module quiz).
 *
 * Module completion % =
 *     lessonWeight × (lessons completed / lessons total)
 *   + (100 − lessonWeight) if the module quiz has been passed
 *
 * The value is written to the existing `progress` table through recordActivity,
 * so the dashboard, at-risk scoring and instructor views pick it up unchanged.
 *
 * Locking: module 1 is always open. Module N opens when module N−1 is completed,
 * or when the learner already has progress on it (e.g. placed there by an instructor).
 */

const learnersRepo       = require('../db/repositories/learners.repo');
const modulesRepo        = require('../db/repositories/modules.repo');
const lessonsRepo        = require('../db/repositories/lessons.repo');
const lessonProgressRepo = require('../db/repositories/lessonProgress.repo');
const progressRepo       = require('../db/repositories/progress.repo');
const quizAttemptsRepo   = require('../db/repositories/quizAttempts.repo');
const { recordActivity } = require('./dashboard.service');
const { getRules }       = require('../config/rules');
const { NotFoundError, ForbiddenError } = require('../lib/errors');

// ─── Pure helpers (unit-tested) ───────────────────────────────────────────────

/**
 * Completion % of one module from its lesson and quiz state.
 * A module with no lessons is judged on the quiz alone.
 */
function computeCompletionPct({ lessonsTotal, lessonsCompleted, quizPassed }, rules = getRules().course) {
  const lessonShare = lessonsTotal > 0 ? lessonsCompleted / lessonsTotal : 1;
  const quizShare   = quizPassed ? 1 : 0;

  if (lessonsTotal === 0) return quizPassed ? 100 : 0;

  const pct = rules.lessonWeight * lessonShare + (100 - rules.lessonWeight) * quizShare;
  return Math.round(Math.min(100, Math.max(0, pct)));
}

/**
 * Decorate ordered modules with status/lock info.
 * @param {Array<{ id, sequence, completionPct, hasProgressRow }>} modules - sorted by sequence
 * @returns same array with { status, locked } added
 */
function applyLocking(modules) {
  let previousCompleted = true;

  return modules.map((m, index) => {
    const completed = m.completionPct >= 100;
    const locked    = index > 0 && !previousCompleted && !m.hasProgressRow;

    let status = 'available';
    if (locked)                    status = 'locked';
    else if (completed)            status = 'completed';
    else if (m.completionPct > 0)  status = 'in_progress';

    previousCompleted = completed;
    return { ...m, status, locked };
  });
}

// ─── Data assembly ────────────────────────────────────────────────────────────

async function loadLearner(learnerId) {
  const learner = await learnersRepo.findById(learnerId);
  if (!learner) throw new NotFoundError('Learner not found');
  return learner;
}

/**
 * Everything needed to describe a learner's course in one pass.
 */
async function loadCourseState(learner) {
  const modules = await modulesRepo.findByProgram(learner.program);
  const moduleIds = modules.map((m) => m.id);

  const [lessons, doneRows, progressRows, attempts] = await Promise.all([
    lessonsRepo.findByModuleIds(moduleIds),
    lessonProgressRepo.findByLearnerId(learner.id),
    progressRepo.findByLearnerId(learner.id),
    quizAttemptsRepo.findByLearnerId(learner.id, { kind: 'module', limit: 500 }),
  ]);

  const done = new Map(doneRows.map((r) => [r.lesson_id, r.completed_at]));
  const progressByModule = new Map(progressRows.map((p) => [p.module_id, p]));

  const decorated = modules.map((module) => {
    const moduleLessons = lessons
      .filter((l) => l.module_id === module.id)
      .sort((a, b) => a.sequence - b.sequence);
    const lessonsCompleted = moduleLessons.filter((l) => done.has(l.id)).length;
    const moduleAttempts = attempts.filter((a) => a.module_id === module.id);
    const quizPassed = moduleAttempts.some((a) => a.passed);
    const bestQuizScore = moduleAttempts.length
      ? Math.max(...moduleAttempts.map((a) => a.score))
      : null;

    const progressRow = progressByModule.get(module.id) ?? null;
    const computed = computeCompletionPct({
      lessonsTotal: moduleLessons.length,
      lessonsCompleted,
      quizPassed,
    });
    // Keep any higher value already recorded (e.g. seeded or instructor-set progress).
    const completionPct = Math.max(computed, progressRow ? Number(progressRow.completion_pct) : 0);

    return {
      id:               module.id,
      code:             module.code,
      name:             module.name,
      description:      module.description,
      sequence:         module.sequence,
      skillIds:         module.skill_ids ?? [],
      lessons:          moduleLessons.map((l) => ({
        id:              l.id,
        title:           l.title,
        sequence:        l.sequence,
        durationMinutes: l.duration_minutes,
        hasVideo:        Boolean(l.video_url),
        completed:       done.has(l.id),
        completedAt:     done.get(l.id) ?? null,
      })),
      lessonsTotal:     moduleLessons.length,
      lessonsCompleted,
      quiz: {
        passed:        quizPassed,
        attempts:      moduleAttempts.length,
        bestScore:     bestQuizScore,
        lastScore:     moduleAttempts[0]?.score ?? null,
        passScore:     getRules().course.quizPassScore,
      },
      completionPct,
      computedPct:      computed,
      hasProgressRow:   Boolean(progressRow),
      progressRow,
    };
  });

  return applyLocking(decorated);
}

function publicModule({ progressRow: _p, hasProgressRow: _h, computedPct: _c, ...rest }) {
  return rest;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * The learner's whole program as module cards.
 */
async function getCourse(learnerId) {
  const learner = await loadLearner(learnerId);
  const modules = await loadCourseState(learner);

  const totalLessons     = modules.reduce((n, m) => n + m.lessonsTotal, 0);
  const completedLessons = modules.reduce((n, m) => n + m.lessonsCompleted, 0);
  const completedModules = modules.filter((m) => m.status === 'completed').length;
  const overallPct = modules.length
    ? Math.round(modules.reduce((n, m) => n + m.completionPct, 0) / modules.length)
    : 0;

  const next = modules.find((m) => m.status === 'in_progress')
            ?? modules.find((m) => m.status === 'available');

  return {
    program: learner.program,
    cohort:  learner.cohort,
    summary: {
      modulesTotal:     modules.length,
      modulesCompleted: completedModules,
      lessonsTotal:     totalLessons,
      lessonsCompleted: completedLessons,
      overallPct,
    },
    continueModuleId: next?.id ?? null,
    modules: modules.map(({ lessons: _l, ...m }) => publicModule(m)),
  };
}

/**
 * Find a module inside the learner's program, or throw.
 * Throws 403 if it is still locked.
 */
async function getUnlockedModule(learner, moduleId) {
  const modules = await loadCourseState(learner);
  const index = modules.findIndex((m) => m.id === moduleId);
  if (index === -1) throw new NotFoundError('Module not found in your program');

  const module = modules[index];
  if (module.locked) {
    throw new ForbiddenError(`Finish "${modules[index - 1].name}" to unlock this module`);
  }
  return { module, modules, index };
}

/**
 * One module with its lessons, quiz state and quiz history.
 */
async function getModuleDetail(learnerId, moduleId) {
  const learner = await loadLearner(learnerId);
  const { module, modules, index } = await getUnlockedModule(learner, moduleId);
  const attempts = await quizAttemptsRepo.findByLearnerId(learnerId, { moduleId, kind: 'module', limit: 20 });

  return {
    module:   publicModule(module),
    previous: index > 0 ? { id: modules[index - 1].id, name: modules[index - 1].name } : null,
    next:     modules[index + 1]
      ? { id: modules[index + 1].id, name: modules[index + 1].name, locked: modules[index + 1].locked }
      : null,
    quizUnlocked: module.lessonsCompleted === module.lessonsTotal,
    attempts,
  };
}

/**
 * Full lesson content plus neighbours for prev/next navigation.
 */
async function getLesson(learnerId, lessonId) {
  const learner = await loadLearner(learnerId);
  const lesson = await lessonsRepo.findById(lessonId);
  if (!lesson) throw new NotFoundError('Lesson not found');

  const { module } = await getUnlockedModule(learner, lesson.module_id);
  const position = module.lessons.findIndex((l) => l.id === lesson.id);

  return {
    lesson: {
      id:              lesson.id,
      title:           lesson.title,
      content:         lesson.content,
      videoUrl:        lesson.video_url,
      durationMinutes: lesson.duration_minutes,
      sequence:        lesson.sequence,
      completed:       module.lessons[position]?.completed ?? false,
    },
    module: {
      id:               module.id,
      name:             module.name,
      lessonsTotal:     module.lessonsTotal,
      lessonsCompleted: module.lessonsCompleted,
      completionPct:    module.completionPct,
    },
    position: position + 1,
    previousLessonId: module.lessons[position - 1]?.id ?? null,
    nextLessonId:     module.lessons[position + 1]?.id ?? null,
  };
}

/**
 * Write the module's current completion into `progress` (feeds dashboard/risk).
 * @param {object} extra - optional { score, attemptsDelta }
 */
async function syncModuleProgress(learner, moduleId, { score, attemptsDelta = 0, timeDelta = 0 } = {}) {
  const modules = await loadCourseState(learner);
  const module = modules.find((m) => m.id === moduleId);
  if (!module) return null;

  const existing = module.progressRow;
  const result = await recordActivity(learner.id, moduleId, {
    attempts:         (existing?.attempts ?? 0) + attemptsDelta,
    completionPct:    module.completionPct,
    timeSpentMinutes: (existing?.time_spent_minutes ?? 0) + timeDelta,
    ...(score !== undefined && { score }),
  });

  return { module: publicModule(module), signalsCreated: result.signalsCreated ?? [] };
}

/**
 * Mark a lesson complete and update module progress.
 */
async function completeLesson(learnerId, lessonId) {
  const learner = await loadLearner(learnerId);
  const lesson = await lessonsRepo.findById(lessonId);
  if (!lesson) throw new NotFoundError('Lesson not found');

  await getUnlockedModule(learner, lesson.module_id);
  await lessonProgressRepo.markComplete(learnerId, lessonId);

  const synced = await syncModuleProgress(learner, lesson.module_id, {
    timeDelta: lesson.duration_minutes,
  });

  return {
    lessonId,
    completed: true,
    module: synced?.module ?? null,
  };
}

module.exports = {
  getCourse,
  getModuleDetail,
  getLesson,
  completeLesson,
  syncModuleProgress,
  getUnlockedModule,
  loadLearner,
  // exported for tests
  computeCompletionPct,
  applyLocking,
};
