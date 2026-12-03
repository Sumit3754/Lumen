'use strict';

/**
 * Prompt for the end-of-module quiz.
 *
 * Gemini writes fresh questions every time from the module's lesson content.
 * Questions from the learner's recent attempts are passed in so they are not repeated.
 */

const MAX_LESSON_CHARS = 9000; // keep the prompt small enough for a fast response

const BACKGROUND_NOTES = {
  stem_grad:            'The learner has a STEM degree — precise terminology is fine.',
  working_professional: 'The learner is a working professional — prefer workplace scenarios.',
  non_technical:        'The learner is non-technical — avoid jargon and use concrete examples.',
};

/**
 * @param {{
 *   learner: { background_type: string, program: string },
 *   module: { name: string, description?: string },
 *   lessons: Array<{ title: string, content: string }>,
 *   skills: Array<{ name: string }>,
 *   questionCount: number,
 *   avoidQuestions: string[],
 * }} ctx
 * @returns {{ system: string, messages: Array<{ role: string, content: string }>, maxTokens: number }}
 */
function buildModuleQuizPrompt({ learner, module, lessons, skills, questionCount, avoidQuestions = [] }) {
  let lessonText = lessons
    .map((l, i) => `### Lesson ${i + 1}: ${l.title}\n${l.content}`)
    .join('\n\n');
  if (lessonText.length > MAX_LESSON_CHARS) {
    lessonText = `${lessonText.slice(0, MAX_LESSON_CHARS)}\n…`;
  }

  const system = [
    'You are an assessment designer for the Lumen adaptive LMS.',
    `Write an end-of-module quiz of exactly ${questionCount} multiple-choice questions for the module "${module.name}".`,
    module.description ? `Module summary: ${module.description}` : '',
    skills.length ? `Skills assessed: ${skills.map((s) => s.name).join(', ')}.` : '',
    `Program: ${learner.program}.`,
    BACKGROUND_NOTES[learner.background_type] ?? '',
    '',
    'Base the questions on the lesson content below. Mix recall, understanding and applied scenario questions.',
    'Every quiz must be new: vary topics, wording and scenarios.',
    avoidQuestions.length
      ? `Do NOT repeat or closely paraphrase these questions the learner has already seen:\n- ${avoidQuestions.slice(0, 15).join('\n- ')}`
      : '',
    '',
    'RULES:',
    '1. Each question has exactly 4 options and exactly ONE correct option.',
    '2. Distractors must be plausible common misconceptions.',
    '3. Return ONLY a JSON array — no markdown, no code fences, no commentary.',
    '4. Each item has keys: question, options, correctIndex (0-based), explanation (one short teaching sentence).',
    '',
    'LESSON CONTENT:',
    lessonText || '(No lesson content yet — use the module summary and skills.)',
  ].filter((line) => line !== '').join('\n');

  return {
    system,
    messages: [{ role: 'user', content: `Write the ${questionCount}-question quiz for "${module.name}" now.` }],
    maxTokens: 4096,
  };
}

module.exports = { buildModuleQuizPrompt };
