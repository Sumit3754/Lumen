'use strict';

/**
 * Instructor course manager. Mounted at /api/instructor.
 * Protected by auth + requireRole('instructor').
 *
 * GET    /courses                      → programs, modules, lesson counts, skill catalog
 * POST   /courses/modules              → create module
 * GET    /courses/modules/:moduleId    → module + lessons (full content)
 * PUT    /courses/modules/:moduleId    → update module
 * DELETE /courses/modules/:moduleId    → delete module (blocked if students have progress)
 * POST   /courses/modules/:moduleId/lessons → create lesson
 * PUT    /courses/lessons/:lessonId    → update lesson
 * DELETE /courses/lessons/:lessonId    → delete lesson
 */

const express     = require('express');
const auth        = require('../../middleware/auth');
const requireRole = require('../../middleware/requireRole');
const { validate } = require('../../lib/validate');
const admin       = require('../../services/courseAdmin.service');
const {
  createModuleBody, updateModuleBody, createLessonBody, updateLessonBody,
  instructorModuleParams, instructorLessonParams,
} = require('../../schemas/course.schemas');

const router = express.Router();

// Guards only this router's paths, so other instructor routers keep their own middleware.
router.use('/courses', auth, requireRole('instructor'));

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

router.get('/courses', wrap(async (_req, res) => {
  res.json(await admin.listCourses());
}));

router.post('/courses/modules', validate({ body: createModuleBody }), wrap(async (req, res) => {
  res.status(201).json(await admin.createModule(req.body));
}));

router.get('/courses/modules/:moduleId', validate({ params: instructorModuleParams }), wrap(async (req, res) => {
  res.json(await admin.getModuleWithLessons(req.params.moduleId));
}));

router.put(
  '/courses/modules/:moduleId',
  validate({ params: instructorModuleParams, body: updateModuleBody }),
  wrap(async (req, res) => {
    res.json(await admin.updateModule(req.params.moduleId, req.body));
  }),
);

router.delete('/courses/modules/:moduleId', validate({ params: instructorModuleParams }), wrap(async (req, res) => {
  await admin.deleteModule(req.params.moduleId);
  res.status(204).end();
}));

router.post(
  '/courses/modules/:moduleId/lessons',
  validate({ params: instructorModuleParams, body: createLessonBody }),
  wrap(async (req, res) => {
    res.status(201).json(await admin.createLesson(req.params.moduleId, req.body));
  }),
);

router.put(
  '/courses/lessons/:lessonId',
  validate({ params: instructorLessonParams, body: updateLessonBody }),
  wrap(async (req, res) => {
    res.json(await admin.updateLesson(req.params.lessonId, req.body));
  }),
);

router.delete('/courses/lessons/:lessonId', validate({ params: instructorLessonParams }), wrap(async (req, res) => {
  await admin.deleteLesson(req.params.lessonId);
  res.status(204).end();
}));

module.exports = router;
