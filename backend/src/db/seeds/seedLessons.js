'use strict';

/**
 * Seed lesson content for every module that has no lessons yet.
 * Safe to re-run: modules that already have lessons (e.g. edited by an
 * instructor) are skipped.
 *
 *   npm run seed:lessons
 */

require('../../config/env');
const modulesRepo = require('../repositories/modules.repo');
const lessonsRepo = require('../repositories/lessons.repo');
const { LESSONS } = require('./lessons.content');

async function seedLessons() {
  const modules = await modulesRepo.findAll();
  const existing = await lessonsRepo.findByModuleIds(modules.map((m) => m.id));
  const withLessons = new Set(existing.map((l) => l.module_id));

  let added = 0;
  let skipped = 0;

  for (const module of modules) {
    const content = LESSONS[module.code];
    if (!content) {
      console.log(`   ${module.code.padEnd(28)} no seed content`);
      continue;
    }
    if (withLessons.has(module.id)) {
      skipped++;
      continue;
    }

    const rows = content.map((lesson, i) => ({
      module_id:        module.id,
      title:            lesson.title,
      content:          lesson.content,
      video_url:        lesson.video_url ?? null,
      sequence:         i + 1,
      duration_minutes: lesson.duration_minutes ?? 10,
    }));
    await lessonsRepo.insertMany(rows);
    added += rows.length;
    console.log(`   ${module.code.padEnd(28)} +${rows.length} lessons`);
  }

  console.log(`\n   ${added} lessons added, ${skipped} modules already had lessons`);
}

module.exports = { seedLessons };

if (require.main === module) {
  console.log('── Lessons ───────────────────────────────────────────');
  seedLessons().catch((err) => {
    console.error('\nLesson seed failed:', err.message);
    process.exit(1);
  });
}
