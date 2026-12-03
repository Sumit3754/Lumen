'use strict';

const supabase = require('../../config/supabase');

/**
 * Completed lessons for one learner.
 * @param {string} learnerId
 * @returns {Promise<Array<{ lesson_id: string, completed_at: string }>>}
 */
async function findByLearnerId(learnerId) {
  if (!learnerId) throw new Error('lessonProgress.findByLearnerId: learnerId is required');

  const { data, error } = await supabase
    .from('lesson_progress')
    .select('lesson_id, completed_at')
    .eq('learner_id', learnerId);

  if (error) throw error;
  return data ?? [];
}

/**
 * Mark a lesson complete. Idempotent: completing twice keeps the first timestamp.
 */
async function markComplete(learnerId, lessonId) {
  if (!learnerId) throw new Error('lessonProgress.markComplete: learnerId is required');
  if (!lessonId)  throw new Error('lessonProgress.markComplete: lessonId is required');

  const { error } = await supabase
    .from('lesson_progress')
    .upsert(
      { learner_id: learnerId, lesson_id: lessonId },
      { onConflict: 'learner_id,lesson_id', ignoreDuplicates: true },
    );

  if (error) throw error;
}

module.exports = { findByLearnerId, markComplete };
