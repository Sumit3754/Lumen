'use strict';

const { z } = require('zod');

const uuid = z.string().uuid('must be a valid UUID');

const moduleParams  = z.object({ moduleId: uuid });
const lessonParams  = z.object({ lessonId: uuid });
const attemptParams = z.object({ attemptId: uuid });

const quizSubmitBody = z.object({
  sessionId: uuid,
  answers:   z.array(z.number().int().min(0).max(3)).min(1, 'must contain at least one answer'),
});

// ── Instructor course manager ────────────────────────────────────────────────

const PROGRAM_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CODE_RE    = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

// Accept common YouTube URL shapes only (watch, youtu.be, embed, shorts).
const youtubeUrl = z
  .string()
  .trim()
  .url('must be a valid URL')
  .refine(
    (v) => /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/)|youtu\.be\/)[\w-]{6,}/.test(v),
    'must be a YouTube link',
  );

const moduleFields = {
  name:        z.string().trim().min(1, 'is required').max(120),
  code:        z.string().trim().toLowerCase().min(2).max(60)
                 .regex(CODE_RE, 'use lowercase letters, numbers, - or _'),
  program:     z.string().trim().min(2).max(80).regex(PROGRAM_RE, 'use lowercase words joined by -'),
  sequence:    z.number().int().min(1).max(999),
  description: z.string().trim().max(1000).optional().nullable(),
  skill_ids:   z.array(uuid).max(20).optional(),
};

const createModuleBody = z.object(moduleFields);
const updateModuleBody = z.object(moduleFields).partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: 'at least one field is required' },
);

const lessonFields = {
  title:            z.string().trim().min(1, 'is required').max(160),
  content:          z.string().max(50000).default(''),
  video_url:        youtubeUrl.optional().nullable().or(z.literal('').transform(() => null)),
  sequence:         z.number().int().min(1).max(999),
  duration_minutes: z.number().int().min(1).max(600).default(10),
};

const createLessonBody = z.object(lessonFields);
const updateLessonBody = z.object({
  title:            lessonFields.title.optional(),
  content:          z.string().max(50000).optional(),
  video_url:        lessonFields.video_url,
  sequence:         lessonFields.sequence.optional(),
  duration_minutes: z.number().int().min(1).max(600).optional(),
}).refine((v) => Object.keys(v).length > 0, { message: 'at least one field is required' });

const instructorModuleParams = z.object({ moduleId: uuid });
const instructorLessonParams = z.object({ lessonId: uuid });

module.exports = {
  moduleParams,
  lessonParams,
  attemptParams,
  quizSubmitBody,
  createModuleBody,
  updateModuleBody,
  createLessonBody,
  updateLessonBody,
  instructorModuleParams,
  instructorLessonParams,
};
