'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  History,
  Lock,
  PlayCircle,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react';
import { PageSkeleton, StudentShell } from '@/components/AppShell';
import { Card, ProgressBar } from '@/components/ui';
import { ErrorPanel, formatDateTime } from '@/components/course/ErrorPanel';
import { useFetch } from '@/hooks/useFetch';
import { EASE_OUT } from '@/lib/constants';

function LessonRow({ lesson, index }) {
  return (
    <Link
      href={`/student/lessons/${lesson.id}`}
      className="flex items-center gap-4 rounded-input border border-[#ded7cd] bg-white/80 px-4 py-3 transition-colors hover:border-primary/40"
    >
      {lesson.completed ? (
        <CheckCircle2 size={22} className="shrink-0 text-primary" />
      ) : (
        <Circle size={22} className="shrink-0 text-muted/50" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-extrabold uppercase text-muted">Lesson {index + 1}</p>
        <p className="truncate text-sm font-extrabold text-text">{lesson.title}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-xs font-bold text-muted">
        {lesson.hasVideo && (
          <span className="inline-flex items-center gap-1"><Video size={13} /> Video</span>
        )}
        <span className="inline-flex items-center gap-1"><Clock3 size={13} /> {lesson.durationMinutes} min</span>
        <ArrowRight size={14} className="text-primary" />
      </div>
    </Link>
  );
}

export default function ModulePage() {
  const { moduleId } = useParams();
  const { data, loading, error, reload } = useFetch(
    moduleId ? `/student/modules/${moduleId}` : null,
    'Could not load this module',
  );

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <StudentShell>
        <ErrorPanel error={error} onRetry={reload} backHref="/student/courses" backLabel="All modules" />
      </StudentShell>
    );
  }
  if (!data) return <PageSkeleton />;

  const { module, previous, next, quizUnlocked, attempts = [] } = data;
  const firstOpen = module.lessons.find((l) => !l.completed) ?? module.lessons[0];

  return (
    <StudentShell max="max-w-6xl">
      <Link href="/student/courses" className="mt-6 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
        <ArrowLeft size={15} /> All modules
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="mt-4 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]"
      >
        <div>
          <p className="text-[11px] font-extrabold uppercase text-primary">Module {module.sequence}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight text-text sm:text-5xl">
            {module.name}
          </h1>
          {module.description && <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{module.description}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {firstOpen && (
              <Link
                href={`/student/lessons/${firstOpen.id}`}
                className="inline-flex h-12 items-center gap-2 rounded-badge bg-primary px-6 text-sm font-extrabold text-white"
              >
                <PlayCircle size={16} />
                {module.lessonsCompleted === 0
                  ? 'Start first lesson'
                  : module.lessonsCompleted < module.lessonsTotal ? 'Continue lessons' : 'Review lessons'}
              </Link>
            )}
            <span className="text-sm font-bold text-muted">
              {module.lessonsCompleted}/{module.lessonsTotal} lessons · {module.completionPct}% complete
            </span>
          </div>
          <ProgressBar value={module.completionPct} className="mt-4 max-w-md" />
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase text-primary">
            <Sparkles size={14} className="text-accent" />
            Module quiz · written by Gemini AI
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-text">
            {module.quiz.passed ? 'Passed' : quizUnlocked ? 'Ready when you are' : 'Unlocks after the lessons'}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">
            A new set of questions is generated from this module&apos;s lessons every time you take it.
            Score {module.quiz.passScore}% or more to complete the module.
          </p>
          {module.quiz.attempts > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-input border border-[#ded7cd] bg-white/80 p-3">
                <p className="font-display text-2xl font-extrabold text-text">{module.quiz.bestScore}%</p>
                <p className="text-xs font-bold uppercase text-muted">Best score</p>
              </div>
              <div className="rounded-input border border-[#ded7cd] bg-white/80 p-3">
                <p className="font-display text-2xl font-extrabold text-text">{module.quiz.attempts}</p>
                <p className="text-xs font-bold uppercase text-muted">Attempts</p>
              </div>
            </div>
          )}
          {quizUnlocked ? (
            <Link
              href={`/student/courses/${module.id}/quiz`}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
            >
              <Trophy size={15} />
              {module.quiz.attempts ? 'Take a new quiz' : 'Take the quiz'}
            </Link>
          ) : (
            <div className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-input bg-[#ece6dd] px-5 text-sm font-extrabold text-muted">
              <Lock size={15} />
              Finish {module.lessonsTotal - module.lessonsCompleted} more lesson(s)
            </div>
          )}
        </Card>
      </motion.section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="p-5">
          <p className="text-[11px] font-extrabold uppercase text-primary">Lessons</p>
          <div className="mt-4 grid gap-2">
            {module.lessons.length ? (
              module.lessons.map((lesson, i) => <LessonRow key={lesson.id} lesson={lesson} index={i} />)
            ) : (
              <p className="text-sm text-muted">No lessons have been added to this module yet.</p>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-primary">
            <History size={13} /> Quiz history
          </p>
          <div className="mt-4 grid gap-2">
            {attempts.length ? attempts.map((a) => (
              <Link
                key={a.id}
                href={`/student/quizzes/${a.id}`}
                className="flex items-center justify-between rounded-input border border-[#ded7cd] bg-white/80 px-3 py-2.5 hover:border-primary/40"
              >
                <span className="text-xs font-bold text-muted">{formatDateTime(a.created_at)}</span>
                <span className={`rounded-badge px-2.5 py-1 text-xs font-extrabold ${a.passed ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'}`}>
                  {a.score}% · {a.passed ? 'Passed' : 'Not passed'}
                </span>
              </Link>
            )) : (
              <p className="text-sm leading-6 text-muted">No attempts yet. Every attempt you take is saved here.</p>
            )}
          </div>
        </Card>
      </section>

      <section className="mt-6 flex flex-col justify-between gap-3 sm:flex-row">
        {previous ? (
          <Link href={`/student/courses/${previous.id}`} className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
            <ArrowLeft size={15} /> {previous.name}
          </Link>
        ) : <span />}
        {next && (
          next.locked ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-muted">
              <Lock size={14} /> Next: {next.name}
            </span>
          ) : (
            <Link href={`/student/courses/${next.id}`} className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
              Next: {next.name} <ArrowRight size={15} />
            </Link>
          )
        )}
      </section>
    </StudentShell>
  );
}
