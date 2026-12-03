'use strict';

/**
 * Unit tests for course progress rules, module locking, quiz scoring and the
 * fallback question lookup. Pure functions only — no database.
 */

process.env.SUPABASE_URL              = process.env.SUPABASE_URL              || 'http://localhost:54321';
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-role-key';
process.env.SUPABASE_JWT_SECRET       = process.env.SUPABASE_JWT_SECRET       || 'test-jwt-secret';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const { computeCompletionPct, applyLocking } = require('../../src/services/course.service');
const { scoreAnswers, shuffle } = require('../../src/services/quiz.service');
const { fallbackFor } = require('../../src/services/llm/prompts/checkin.prompt');
const { buildModuleQuizPrompt } = require('../../src/services/llm/prompts/moduleQuiz.prompt');

const RULES = { lessonWeight: 80 };

describe('computeCompletionPct()', () => {
  test('nothing done → 0%', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 4, lessonsCompleted: 0, quizPassed: false }, RULES), 0);
  });

  test('half the lessons → 40%', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 4, lessonsCompleted: 2, quizPassed: false }, RULES), 40);
  });

  test('all lessons, quiz not passed → 80%', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 2, lessonsCompleted: 2, quizPassed: false }, RULES), 80);
  });

  test('all lessons + quiz passed → 100%', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 2, lessonsCompleted: 2, quizPassed: true }, RULES), 100);
  });

  test('module without lessons depends on the quiz only', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 0, lessonsCompleted: 0, quizPassed: false }, RULES), 0);
    assert.equal(computeCompletionPct({ lessonsTotal: 0, lessonsCompleted: 0, quizPassed: true }, RULES), 100);
  });

  test('rounds to a whole number', () => {
    assert.equal(computeCompletionPct({ lessonsTotal: 3, lessonsCompleted: 1, quizPassed: false }, RULES), 27);
  });
});

describe('applyLocking()', () => {
  const mod = (id, completionPct, hasProgressRow = false) => ({ id, completionPct, hasProgressRow });

  test('first module is always open', () => {
    const [first] = applyLocking([mod('a', 0)]);
    assert.equal(first.locked, false);
    assert.equal(first.status, 'available');
  });

  test('next module is locked until the previous one is complete', () => {
    const result = applyLocking([mod('a', 80), mod('b', 0)]);
    assert.equal(result[0].status, 'in_progress');
    assert.equal(result[1].status, 'locked');
  });

  test('completing a module unlocks the next', () => {
    const result = applyLocking([mod('a', 100), mod('b', 0), mod('c', 0)]);
    assert.deepEqual(result.map((m) => m.status), ['completed', 'available', 'locked']);
  });

  test('a module with existing progress stays open even if the previous is unfinished', () => {
    const result = applyLocking([mod('a', 50), mod('b', 35, true)]);
    assert.equal(result[1].locked, false);
    assert.equal(result[1].status, 'in_progress');
  });
});

describe('scoreAnswers()', () => {
  const questions = [
    { question: 'Q1', options: ['a', 'b', 'c', 'd'], correctIndex: 1, explanation: 'e1' },
    { question: 'Q2', options: ['a', 'b', 'c', 'd'], correctIndex: 3, explanation: 'e2' },
  ];

  test('scores and builds a review', () => {
    const { score, correctAnswers, review } = scoreAnswers(questions, [1, 0]);
    assert.equal(score, 50);
    assert.equal(correctAnswers, 1);
    assert.equal(review[0].isCorrect, true);
    assert.equal(review[1].isCorrect, false);
    assert.equal(review[1].selectedIndex, 0);
    assert.equal(review[1].correctIndex, 3);
  });

  test('rejects the wrong number of answers', () => {
    assert.throws(() => scoreAnswers(questions, [1]), /Expected 2 answers/);
  });
});

describe('shuffle()', () => {
  test('keeps the same items and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
    assert.deepEqual(input, [1, 2, 3, 4, 5]);
  });
});

describe('fallbackFor()', () => {
  test('maps DB skill codes to the fallback bank', () => {
    for (const code of ['sql', 'python', 'machine_learning', 'power_bi', 'deep_learning', 'generative_ai']) {
      assert.ok(fallbackFor(code)?.length > 0, `expected fallback questions for ${code}`);
    }
  });

  test('returns null for skills without a bank', () => {
    assert.equal(fallbackFor('computer_vision'), null);
  });
});

describe('buildModuleQuizPrompt()', () => {
  const base = {
    learner: { background_type: 'non_technical', program: 'data-analytics-bootcamp' },
    module: { name: 'SQL for Data Analysis', description: 'Querying data' },
    lessons: [{ title: 'SELECT basics', content: 'Use WHERE to filter rows.' }],
    skills: [{ name: 'SQL & Databases' }],
    questionCount: 5,
  };

  test('includes lesson content, question count and a JSON-only rule', () => {
    const { system, maxTokens } = buildModuleQuizPrompt(base);
    assert.match(system, /exactly 5 multiple-choice questions/);
    assert.match(system, /Use WHERE to filter rows/);
    assert.match(system, /ONLY a JSON array/);
    assert.ok(maxTokens >= 2048);
  });

  test('tells the model which questions not to repeat', () => {
    const { system } = buildModuleQuizPrompt({ ...base, avoidQuestions: ['What does WHERE do?'] });
    assert.match(system, /Do NOT repeat/);
    assert.match(system, /What does WHERE do\?/);
  });
});
