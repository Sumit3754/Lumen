'use strict';

const { z } = require('zod');

const BACKGROUND_TYPES = ['non_technical', 'stem_grad', 'working_professional'];

const completeBody = z.object({
  // Optional explicit skill overrides: { [skillCode]: proficiency 0–1 }
  answers:         z.record(z.string(), z.number().min(0).max(1)).optional().default({}),
  // Optional profile updates chosen on the onboarding screen
  background_type: z.enum(BACKGROUND_TYPES).optional(),
  goal:            z.string().trim().min(1).max(500).optional(),
});

module.exports = { completeBody };
