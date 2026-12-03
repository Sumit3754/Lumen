'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ClipboardCheck, Sparkles, Target, Trophy } from 'lucide-react';
import { EmptyState, PageSkeleton, StudentShell } from '@/components/AppShell';
import { Card, MetricCard } from '@/components/ui';
import { ErrorPanel, formatDateTime } from '@/components/course/ErrorPanel';
import { useFetch } from '@/hooks/useFetch';
import { CARD_V, CONTAINER_V } from '@/lib/constants';

const FILTERS = [
  { value: 'all',     label: 'All' },
  { value: 'module',  label: 'Module quizzes' },
  { value: 'checkin', label: 'Skill check-ins' },
];

export default function QuizHistoryPage() {
  const { data, loading, error, reload } = useFetch('/student/quiz-attempts', 'Could not load your quiz history');
  const [filter, setFilter] = useState('all');

  const attempts = useMemo(
    () => (data?.attempts ?? []).filter((a) => filter === 'all' || a.kind === filter),
    [data, filter],
  );

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <StudentShell>
        <ErrorPanel error={error} onRetry={reload} />
      </StudentShell>
    );
  }

  const stats = data?.stats ?? {};

  return (
    <StudentShell>
      <section className="mt-8">
        <div className="inline-flex items-center gap-2 rounded-badge bg-primary/10 px-3 py-1.5 text-[11px] font-extrabold uppercase text-primary">
          <ClipboardCheck size={13} />
          Quiz history
        </div>
        <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.96] text-text sm:text-6xl">Every attempt, on record.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          Each quiz is newly written by Gemini AI, so no two attempts are the same. Every result is saved here
          with your answers and explanations, and your instructor sees the same record.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <MetricCard icon={ClipboardCheck} label="Attempts" value={stats.totalAttempts ?? 0} copy="Module quizzes and check-ins." />
        <MetricCard icon={Target} label="Average" value={stats.averageScore != null ? `${stats.averageScore}%` : '—'} copy="Across all attempts." />
        <MetricCard icon={Trophy} label="Best" value={stats.bestScore != null ? `${stats.bestScore}%` : '—'} copy="Highest single score." />
        <MetricCard icon={Sparkles} label="Passed" value={stats.passed ?? 0} copy="Attempts at or above the pass mark." />
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`h-9 rounded-badge px-4 text-xs font-extrabold transition-colors ${
                filter === f.value ? 'bg-primary text-white' : 'border border-[#d8d0c4] bg-white text-text'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {attempts.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={ClipboardCheck}
              title="No quizzes yet"
              copy="Finish a module's lessons and take its quiz, or run a skill check-in from the Skills page."
              action={
                <Link href="/student/courses" className="inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white">
                  Go to courses <ArrowRight size={15} />
                </Link>
              }
            />
          </div>
        ) : (
          <motion.div className="mt-5 grid gap-3" variants={CONTAINER_V} initial="hidden" animate="show">
            {attempts.map((a) => (
              <motion.div key={a.id} variants={CARD_V}>
                <Link href={`/student/quizzes/${a.id}`}>
                  <Card variant="flat" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase text-muted">
                        {a.kind === 'module' ? 'Module quiz' : 'Skill check-in'} · {formatDateTime(a.created_at)}
                        {a.source === 'fallback' && ' · practice bank'}
                      </p>
                      <p className="mt-1 font-display text-lg font-extrabold text-text">{a.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-muted">{a.correct_answers}/{a.total_questions} correct</span>
                      <span className={`rounded-badge px-3 py-1.5 text-sm font-extrabold ${a.passed ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'}`}>
                        {a.score}%
                      </span>
                      <ArrowRight size={15} className="text-primary" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </StudentShell>
  );
}
