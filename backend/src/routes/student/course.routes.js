'use strict';

/**
 * Student course routes. Mounted at /api/student.
 * Protected by auth + requireRole('student') + ownLearnerOnly.
 *
 * GET  /course                          → program with module cards
 * GET  /modules/:moduleId               → module, lessons, quiz state, attempts
 * GET  /lessons/:lessonId               → lesson content + prev/next
 * POST /lessons/:lessonId/complete      → mark lesson done, update module progress
 * POST /modules/:moduleId/quiz/start    → new Gemini quiz for the module
 * POST /modules/:moduleId/quiz/submit   → score, update skills, save attempt
 * GET  /quiz-attempts                   → full quiz history with stats
 * GET  /quiz-attempts/:attemptId        → one attempt with question review
 */

const express        = require('express');
const auth           = require('../../middleware/auth');
const requireRole    = require('../../middleware/requireRole');
const ownLearnerOnly = require('../../middleware/ownLearnerOnly');
const { validate }   = require('../../lib/validate');
const course         = require('../../services/course.service');
const quiz           = require('../../services/quiz.service');
const {
  moduleParams, lessonParams, attemptParams, quizSubmitBody,
} = require('../../schemas/course.schemas');

const router = express.Router();

router.use(auth, requireRole('student'), ownLearnerOnly);

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

router.get('/course', wrap(async (req, res) => {
  res.json(await course.getCourse(req.learnerId));
}));

router.get('/modules/:moduleId', validate({ params: moduleParams }), wrap(async (req, res) => {
  res.json(await course.getModuleDetail(req.learnerId, req.params.moduleId));
}));

router.get('/lessons/:lessonId', validate({ params: lessonParams }), wrap(async (req, res) => {
  res.json(await course.getLesson(req.learnerId, req.params.lessonId));
}));

router.post('/lessons/:lessonId/complete', validate({ params: lessonParams }), wrap(async (req, res) => {
  res.status(201).json(await course.completeLesson(req.learnerId, req.params.lessonId));
}));

router.post('/modules/:moduleId/quiz/start', validate({ params: moduleParams }), wrap(async (req, res) => {
  res.status(201).json(await quiz.startModuleQuiz(req.learnerId, req.params.moduleId));
}));

router.post(
  '/modules/:moduleId/quiz/submit',
  validate({ params: moduleParams, body: quizSubmitBody }),
  wrap(async (req, res) => {
    const { sessionId, answers } = req.body;
    res.status(201).json(
      await quiz.submitModuleQuiz(req.learnerId, req.params.moduleId, sessionId, answers),
    );
  }),
);

router.get('/quiz-attempts', wrap(async (req, res) => {
  res.json(await quiz.getQuizHistory(req.learnerId));
}));

router.get('/quiz-attempts/:attemptId', validate({ params: attemptParams }), wrap(async (req, res) => {
  res.json(await quiz.getQuizAttempt(req.learnerId, req.params.attemptId));
}));

module.exports = router;
