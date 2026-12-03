// Sample course data for demo mode (no backend). Mirrors the real API shapes.

const QUIZ = (passed, bestScore, attempts) => ({ passed, bestScore, lastScore: bestScore, attempts, passScore: 60 });

const lessonRow = (id, title, sequence, completed, hasVideo = false) => ({
  id, title, sequence, durationMinutes: 15, hasVideo, completed, completedAt: completed ? '2026-05-01T10:00:00Z' : null,
});

const MODULES = [
  {
    id: 'demo-mod-1', code: 'da-excel-fundamentals', name: 'Excel Fundamentals', sequence: 1,
    description: 'Core Excel skills: formulas, pivot tables, charts, data cleaning for analysts',
    skillIds: [], lessonsTotal: 2, lessonsCompleted: 2, completionPct: 100, status: 'completed', locked: false,
    quiz: QUIZ(true, 80, 1),
    lessons: [
      lessonRow('demo-les-1', 'Formulas, cell references and core functions', 1, true, true),
      lessonRow('demo-les-2', 'PivotTables and descriptive statistics', 2, true, true),
    ],
  },
  {
    id: 'demo-mod-2', code: 'da-sql-analysis', name: 'SQL for Data Analysis', sequence: 2,
    description: 'SELECT, JOINs, GROUP BY, window functions for business analysis',
    skillIds: [], lessonsTotal: 2, lessonsCompleted: 1, completionPct: 40, status: 'in_progress', locked: false,
    quiz: QUIZ(false, null, 0),
    lessons: [
      lessonRow('demo-les-3', 'SELECT, WHERE and ORDER BY', 1, true, true),
      lessonRow('demo-les-4', 'GROUP BY, aggregates and JOINs', 2, false),
    ],
  },
  {
    id: 'demo-mod-3', code: 'da-python-analytics', name: 'Python for Analytics', sequence: 3,
    description: 'pandas, numpy and notebooks for data analysis',
    skillIds: [], lessonsTotal: 2, lessonsCompleted: 0, completionPct: 0, status: 'locked', locked: true,
    quiz: QUIZ(false, null, 0),
    lessons: [
      lessonRow('demo-les-5', 'Python essentials for analysts', 1, false),
      lessonRow('demo-les-6', 'pandas: load, clean and summarise data', 2, false, true),
    ],
  },
];

export const demoCourse = {
  program: 'data-analytics-bootcamp',
  cohort: 'da-2026-spring',
  summary: { modulesTotal: 3, modulesCompleted: 1, lessonsTotal: 6, lessonsCompleted: 3, overallPct: 47 },
  continueModuleId: 'demo-mod-2',
  modules: MODULES.map(({ lessons: _l, ...m }) => m),
};

const DEMO_ATTEMPTS = [
  {
    id: 'demo-att-1', kind: 'module', module_id: 'demo-mod-1', skill_id: null,
    title: 'Excel Fundamentals — module quiz', score: 80, correct_answers: 4, total_questions: 5,
    passed: true, source: 'gemini', created_at: '2026-05-02T09:30:00Z',
  },
  {
    id: 'demo-att-2', kind: 'checkin', module_id: null, skill_id: 'demo-skill-sql',
    title: 'SQL & Databases — skill check-in', score: 50, correct_answers: 2, total_questions: 4,
    passed: false, source: 'gemini', created_at: '2026-05-04T14:10:00Z',
  },
];

export const demoQuizHistory = {
  stats: { totalAttempts: 2, averageScore: 65, bestScore: 80, passed: 1, moduleQuizzes: 1, checkins: 1 },
  attempts: [...DEMO_ATTEMPTS].reverse(),
};

export function demoQuizAttempt(id) {
  const attempt = DEMO_ATTEMPTS.find((a) => a.id === id) ?? DEMO_ATTEMPTS[0];
  return {
    ...attempt,
    moduleName: attempt.module_id ? 'Excel Fundamentals' : null,
    review: [
      {
        question: 'Which reference stays fixed when a formula is copied?',
        options: ['A2', '$A$2', 'A$2B', '#A2'],
        selectedIndex: 1, correctIndex: 1, isCorrect: true,
        explanation: 'Dollar signs lock both the column and the row.',
      },
      {
        question: 'Which measure is most robust to outliers?',
        options: ['Mean', 'Median', 'Maximum', 'Range'],
        selectedIndex: 0, correctIndex: 1, isCorrect: false,
        explanation: 'The median is the middle value, so extreme values barely move it.',
      },
    ],
  };
}

export function demoModuleDetail(id) {
  const index = Math.max(0, MODULES.findIndex((m) => m.id === id));
  const mod = MODULES[index];
  return {
    module: mod,
    previous: index > 0 ? { id: MODULES[index - 1].id, name: MODULES[index - 1].name } : null,
    next: MODULES[index + 1] ? { id: MODULES[index + 1].id, name: MODULES[index + 1].name, locked: MODULES[index + 1].locked } : null,
    quizUnlocked: mod.lessonsCompleted === mod.lessonsTotal,
    attempts: DEMO_ATTEMPTS.filter((a) => a.module_id === mod.id),
  };
}

export function demoLesson(id) {
  const mod = MODULES.find((m) => m.lessons.some((l) => l.id === id)) ?? MODULES[1];
  const position = Math.max(0, mod.lessons.findIndex((l) => l.id === id));
  const lesson = mod.lessons[position];
  return {
    lesson: {
      id: lesson.id,
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      sequence: lesson.sequence,
      completed: lesson.completed,
      videoUrl: lesson.hasVideo ? 'https://www.youtube.com/watch?v=HXV3zeQKqGY' : null,
      content: `## Demo lesson\nThis is a preview of **${lesson.title}**.\n\nIn the full app, lessons contain notes, code examples, tables and an optional video. Finishing a lesson updates your module progress, your dashboard and what your instructor sees.\n\n\`\`\`sql\nSELECT name, total_spent\nFROM customers\nORDER BY total_spent DESC\nLIMIT 10;\n\`\`\`\n\n### Key takeaways\n- Read the notes, watch the video, then mark the lesson complete.\n- Finish every lesson to unlock the Gemini-generated module quiz.`,
    },
    module: {
      id: mod.id, name: mod.name, lessonsTotal: mod.lessonsTotal,
      lessonsCompleted: mod.lessonsCompleted, completionPct: mod.completionPct,
    },
    position: position + 1,
    previousLessonId: mod.lessons[position - 1]?.id ?? null,
    nextLessonId: mod.lessons[position + 1]?.id ?? null,
  };
}

export const demoModuleQuiz = {
  sessionId: 'demo-session',
  moduleId: 'demo-mod-1',
  moduleName: 'Excel Fundamentals',
  source: 'gemini',
  passScore: 60,
  questions: [
    { question: 'Which function adds values that meet several conditions?', options: ['SUM', 'SUMIFS', 'COUNT', 'AVERAGE'] },
    { question: 'Which measure is most robust to outliers?', options: ['Mean', 'Median', 'Maximum', 'Range'] },
  ],
};

export const demoModuleQuizResult = {
  attemptId: 'demo-att-1',
  score: 100, correctAnswers: 2, totalQuestions: 2, passed: true, passScore: 60, source: 'gemini',
  skillUpdates: [{ skillId: 'demo-skill-excel', code: 'excel', name: 'Excel & Spreadsheets', proficiency: 0.7 }],
  module: { name: 'Excel Fundamentals', completionPct: 100 },
  review: [
    { question: 'Which function adds values that meet several conditions?', options: ['SUM', 'SUMIFS', 'COUNT', 'AVERAGE'], selectedIndex: 1, correctIndex: 1, isCorrect: true, explanation: 'SUMIFS sums a range using one or more criteria.' },
    { question: 'Which measure is most robust to outliers?', options: ['Mean', 'Median', 'Maximum', 'Range'], selectedIndex: 1, correctIndex: 1, isCorrect: true, explanation: 'The median is the middle value, so extreme values barely move it.' },
  ],
};

export const demoInstructorCourses = {
  programs: [
    {
      program: 'data-analytics-bootcamp',
      modules: MODULES.map((m) => ({
        id: m.id, code: m.code, name: m.name, program: 'data-analytics-bootcamp', sequence: m.sequence,
        description: m.description, skillIds: [], skills: [], lessonCount: m.lessonsTotal, totalMinutes: 30,
      })),
    },
  ],
  skills: [],
};

export function demoInstructorModule(id) {
  const m = MODULES.find((x) => x.id === id) ?? MODULES[0];
  return {
    module: {
      id: m.id, code: m.code, name: m.name, program: 'data-analytics-bootcamp',
      sequence: m.sequence, description: m.description, skill_ids: [],
    },
    lessons: m.lessons.map((l) => ({
      id: l.id, module_id: m.id, title: l.title, sequence: l.sequence, duration_minutes: l.durationMinutes,
      video_url: l.hasVideo ? 'https://www.youtube.com/watch?v=HXV3zeQKqGY' : null,
      content: `## ${l.title}\nDemo lesson content.`,
    })),
  };
}
