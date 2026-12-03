'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Library,
  Lock,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { EmptyState, PageSkeleton, StudentShell } from '@/components/AppShell';
import { Card, ProgressBar } from '@/components/ui';
import { ErrorPanel, prettyProgram } from '@/components/course/ErrorPanel';
import { useFetch } from '@/hooks/useFetch';
import { CARD_V, CONTAINER_V } from '@/lib/constants';

const STATUS = {
  completed:   { label: 'Completed',   icon: CheckCircle2, cls: 'bg-primary/10 text-primary' },
  in_progress: { label: 'In progress', icon: PlayCircle,   cls: 'bg-accent/20 text-[#9b5f1e]' },
  available:   { label: 'Start',       icon: BookOpen,     cls: 'bg-[#efe8de] text-text' },
  locked:      { label: 'Locked',      icon: Lock,         cls: 'bg-[#ece6dd] text-muted' },
};

function ModuleCard({ module, index }) {
  const meta = STATUS[module.status] ?? STATUS.available;
  const Icon = meta.icon;
  const locked = module.status === 'locked';

  const body = (
    <Card
      variant="flat"
      className={`flex h-full flex-col p-5 ${locked ? 'opacity-60' : 'transition-transform duration-micro hover:-translate-y-0.5'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-primary font-display text-lg font-extrabold text-white">
            {index + 1}
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase text-muted">Module {module.sequence}</p>
            <h3 className="font-display text-xl font-extrabold leading-tight text-text">{module.name}</h3>
          </div>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-badge px-3 py-1.5 text-xs font-extrabold ${meta.cls}`}>
          <Icon size={13} />
          {meta.label}
        </span>
      </div>

      {module.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{module.description}</p>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between text-xs font-bold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={13} />
            {module.lessonsCompleted}/{module.lessonsTotal} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Trophy size={13} />
            {module.quiz.passed
              ? `Quiz passed (${module.quiz.bestScore}%)`
              : module.quiz.attempts
                ? `Best quiz ${module.quiz.bestScore}%`
                : 'Quiz pending'}
          </span>
        </div>
        <ProgressBar value={module.completionPct} className="mt-3" />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-extrabold text-text">{module.completionPct}% complete</span>
          {locked ? (
            <span className="text-xs font-bold text-muted">Finish the previous module</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
              Open <ArrowRight size={13} />
            </span>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <motion.div variants={CARD_V}>
      {locked ? body : <Link href={`/student/courses/${module.id}`} className="block h-full">{body}</Link>}
    </motion.div>
  );
}

export default function CoursesPage() {
  const { data, loading, error, reload } = useFetch('/student/course', 'Could not load your course');

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <StudentShell>
        <ErrorPanel error={error} onRetry={reload} />
      </StudentShell>
    );
  }

  const { program, summary, modules = [], continueModuleId } = data ?? {};
  const continueModule = modules.find((m) => m.id === continueModuleId);

  return (
    <StudentShell>
      <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-badge bg-primary/10 px-3 py-1.5 text-[11px] font-extrabold uppercase text-primary">
            <Library size={13} />
            Your program
          </div>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.96] text-text sm:text-6xl">
            {prettyProgram(program)}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Work through each module in order: read the lessons, then pass the module quiz to unlock the next one.
            Every lesson and quiz updates your skills and dashboard.
          </p>
          {continueModule && (
            <Link
              href={`/student/courses/${continueModule.id}`}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-badge bg-primary px-6 text-sm font-extrabold text-white"
            >
              {continueModule.status === 'in_progress' ? 'Continue' : 'Start'}: {continueModule.name}
              <ArrowRight size={15} />
            </Link>
          )}
        </div>

        <Card className="p-6">
          <p className="text-[11px] font-extrabold uppercase text-primary">Course progress</p>
          <p className="mt-2 font-display text-6xl font-extrabold text-text">{summary?.overallPct ?? 0}%</p>
          <ProgressBar value={summary?.overallPct ?? 0} className="mt-3" />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-input border border-[#ded7cd] bg-white/80 p-4">
              <p className="font-display text-3xl font-extrabold text-text">
                {summary?.modulesCompleted ?? 0}/{summary?.modulesTotal ?? 0}
              </p>
              <p className="mt-1 text-xs font-bold uppercase text-muted">Modules done</p>
            </div>
            <div className="rounded-input border border-[#ded7cd] bg-white/80 p-4">
              <p className="font-display text-3xl font-extrabold text-text">
                {summary?.lessonsCompleted ?? 0}/{summary?.lessonsTotal ?? 0}
              </p>
              <p className="mt-1 text-xs font-bold uppercase text-muted">Lessons done</p>
            </div>
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-muted">
            <Clock3 size={13} />
            Lessons count for 80% of a module, the quiz for 20%.
          </p>
        </Card>
      </section>

      <section className="mt-10">
        {modules.length === 0 ? (
          <EmptyState
            icon={Library}
            title="No modules yet"
            copy="Your instructor has not published modules for this program yet."
          />
        ) : (
          <motion.div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            variants={CONTAINER_V}
            initial="hidden"
            animate="show"
          >
            {modules.map((module, index) => (
              <ModuleCard key={module.id} module={module} index={index} />
            ))}
          </motion.div>
        )}
      </section>
    </StudentShell>
  );
}
