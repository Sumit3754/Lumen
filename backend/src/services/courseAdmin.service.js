'use strict';

/**
 * courseAdmin.service.js — instructor course manager.
 *
 * Programs are the distinct `modules.program` values. Instructors can add,
 * edit and delete modules and their lessons.
 */

const modulesRepo  = require('../db/repositories/modules.repo');
const lessonsRepo  = require('../db/repositories/lessons.repo');
const skillsRepo   = require('../db/repositories/skills.repo');
const { NotFoundError, BadRequestError } = require('../lib/errors');

// Postgres error codes we turn into friendly messages
const PG_UNIQUE_VIOLATION      = '23505';
const PG_FOREIGN_KEY_VIOLATION = '23503';

function friendlyDbError(err, { duplicate, inUse } = {}) {
  if (err?.code === PG_UNIQUE_VIOLATION && duplicate) return new BadRequestError(duplicate);
  if (err?.code === PG_FOREIGN_KEY_VIOLATION && inUse) return new BadRequestError(inUse);
  return err;
}

/**
 * Every program with its modules and lesson counts, plus the skill catalog.
 */
async function listCourses() {
  const [modules, skills] = await Promise.all([modulesRepo.findAll(), skillsRepo.findAll()]);
  const lessons = await lessonsRepo.findByModuleIds(modules.map((m) => m.id));

  const skillById = new Map(skills.map((s) => [s.id, s]));
  const programs = new Map();

  for (const m of modules) {
    if (!programs.has(m.program)) programs.set(m.program, []);
    const moduleLessons = lessons.filter((l) => l.module_id === m.id);
    programs.get(m.program).push({
      id:          m.id,
      code:        m.code,
      name:        m.name,
      program:     m.program,
      sequence:    m.sequence,
      description: m.description,
      skillIds:    m.skill_ids ?? [],
      skills:      (m.skill_ids ?? []).map((id) => skillById.get(id)).filter(Boolean)
                     .map(({ id, code, name }) => ({ id, code, name })),
      lessonCount: moduleLessons.length,
      totalMinutes: moduleLessons.reduce((n, l) => n + l.duration_minutes, 0),
    });
  }

  return {
    programs: [...programs.entries()].map(([program, list]) => ({
      program,
      modules: list.sort((a, b) => a.sequence - b.sequence),
    })),
    skills: skills.map(({ id, code, name, domain }) => ({ id, code, name, domain })),
  };
}

async function getModuleWithLessons(moduleId) {
  const module = await modulesRepo.findById(moduleId);
  if (!module) throw new NotFoundError('Module not found');
  const lessons = await lessonsRepo.findByModuleId(moduleId);
  return { module, lessons };
}

async function createModule(fields) {
  try {
    return await modulesRepo.create(fields);
  } catch (err) {
    throw friendlyDbError(err, { duplicate: `A module with code "${fields.code}" already exists` });
  }
}

async function updateModule(moduleId, fields) {
  const existing = await modulesRepo.findById(moduleId);
  if (!existing) throw new NotFoundError('Module not found');
  try {
    return await modulesRepo.update(moduleId, fields);
  } catch (err) {
    throw friendlyDbError(err, { duplicate: `A module with code "${fields.code}" already exists` });
  }
}

async function deleteModule(moduleId) {
  const existing = await modulesRepo.findById(moduleId);
  if (!existing) throw new NotFoundError('Module not found');
  try {
    await modulesRepo.remove(moduleId);
  } catch (err) {
    throw friendlyDbError(err, {
      inUse: 'Students already have progress in this module, so it cannot be deleted. Edit it instead.',
    });
  }
}

async function createLesson(moduleId, fields) {
  const module = await modulesRepo.findById(moduleId);
  if (!module) throw new NotFoundError('Module not found');
  return lessonsRepo.create(moduleId, fields);
}

async function updateLesson(lessonId, fields) {
  const existing = await lessonsRepo.findById(lessonId);
  if (!existing) throw new NotFoundError('Lesson not found');
  return lessonsRepo.update(lessonId, fields);
}

async function deleteLesson(lessonId) {
  const existing = await lessonsRepo.findById(lessonId);
  if (!existing) throw new NotFoundError('Lesson not found');
  await lessonsRepo.remove(lessonId);
}

module.exports = {
  listCourses,
  getModuleWithLessons,
  createModule,
  updateModule,
  deleteModule,
  createLesson,
  updateLesson,
  deleteLesson,
};
