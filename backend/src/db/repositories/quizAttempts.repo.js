'use strict';

const supabase = require('../../config/supabase');

/**
 * Store one finished quiz attempt (check-in or module quiz).
 * @param {object} row - { learner_id, kind, skill_id?, module_id?, title, score,
 *                         correct_answers, total_questions, passed, source, review }
 */
async function create(row) {
  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert(row)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Attempts for a learner, newest first.
 * @param {string} learnerId
 * @param {{ moduleId?: string, skillId?: string, kind?: string, limit?: number, withReview?: boolean }} [opts]
 */
async function findByLearnerId(learnerId, { moduleId, skillId, kind, limit = 100, withReview = false } = {}) {
  if (!learnerId) throw new Error('quizAttempts.findByLearnerId: learnerId is required');

  const columns = withReview
    ? '*'
    : 'id, learner_id, kind, skill_id, module_id, title, score, correct_answers, total_questions, passed, source, created_at';

  let query = supabase
    .from('quiz_attempts')
    .select(columns)
    .eq('learner_id', learnerId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (moduleId) query = query.eq('module_id', moduleId);
  if (skillId)  query = query.eq('skill_id', skillId);
  if (kind)     query = query.eq('kind', kind);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

async function findById(id) {
  if (!id) throw new Error('quizAttempts.findById: id is required');

  const { data, error } = await supabase
    .from('quiz_attempts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

module.exports = { create, findByLearnerId, findById };
