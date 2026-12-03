'use strict';

const supabase = require('../../config/supabase');

const EDITABLE = ['title', 'content', 'video_url', 'sequence', 'duration_minutes'];

function pickEditable(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([key, value]) => EDITABLE.includes(key) && value !== undefined),
  );
}

/**
 * All lessons for a set of modules, ordered by module then sequence.
 * @param {string[]} moduleIds
 */
async function findByModuleIds(moduleIds) {
  if (!moduleIds?.length) return [];

  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .in('module_id', moduleIds)
    .order('sequence', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

async function findByModuleId(moduleId) {
  if (!moduleId) throw new Error('lessons.findByModuleId: moduleId is required');
  return findByModuleIds([moduleId]);
}

async function findById(id) {
  if (!id) throw new Error('lessons.findById: id is required');

  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

async function create(moduleId, fields) {
  if (!moduleId) throw new Error('lessons.create: moduleId is required');

  const { data, error } = await supabase
    .from('lessons')
    .insert({ module_id: moduleId, ...pickEditable(fields) })
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function update(id, fields) {
  if (!id) throw new Error('lessons.update: id is required');

  const { data, error } = await supabase
    .from('lessons')
    .update(pickEditable(fields))
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function remove(id) {
  if (!id) throw new Error('lessons.remove: id is required');

  const { error } = await supabase.from('lessons').delete().eq('id', id);
  if (error) throw error;
}

/** Bulk insert (used by the seed script). */
async function insertMany(rows) {
  if (!rows?.length) return [];

  const { data, error } = await supabase.from('lessons').insert(rows).select();
  if (error) throw error;
  return data ?? [];
}

module.exports = { findByModuleIds, findByModuleId, findById, create, update, remove, insertMany };
