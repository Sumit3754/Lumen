'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { PageSkeleton, StudentShell } from '@/components/AppShell';
import { Card } from '@/components/ui';
import { ErrorPanel, formatDateTime } from '@/components/course/ErrorPanel';
import { QuizReview } from '@/components/course/QuizReview';
import { useFetch } from '@/hooks/useFetch';

export default function QuizAttemptPage() {
  const { attemptId } = useParams();
  const { data, loading, error, reload } = useFetch(
    attemptId ? `/student/quiz-attempts/${attemptId}` : null,
    'Could not load this attempt',
  );

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <StudentShell>
        <ErrorPanel error={error} onRetry={reload} backHref="/student/quizzes" backLabel="Quiz history" />
      </StudentShell>
    );
  }
  if (!data) return <PageSkeleton />;

  return (
    <StudentShell max="max-w-4xl">
      <Link href="/student/quizzes" className="mt-6 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
        <ArrowLeft size={15} /> Quiz history
      </Link>

      <Card className="mt-4 overflow-hidden">
        <div className={`p-6 text-white sm:p-8 ${data.passed ? 'bg-primary' : 'bg-[#8a4b1d]'}`}>
          <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase text-white/70">
            <Sparkles size={13} className="text-accent" />
            {data.kind === 'module' ? 'Module quiz' : 'Skill check-in'} · {formatDateTime(data.created_at)}
            {data.source === 'gemini' ? ' · Gemini AI' : ' · practice bank'}
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold">{data.title}</h1>
          <p className="mt-4 font-display text-6xl font-extrabold">{data.score}%</p>
          <p className="mt-2 text-sm text-white/80">
            {data.correct_answers} of {data.total_questions} correct · {data.passed ? 'Passed' : 'Not passed'}
          </p>
        </div>
        <div className="p-6 sm:p-8">
          <p className="mb-4 text-[11px] font-extrabold uppercase text-primary">Your answers</p>
          <QuizReview review={data.review} />
          {data.module_id && (
            <Link
              href={`/student/courses/${data.module_id}`}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
            >
              Back to {data.moduleName ?? 'module'}
            </Link>
          )}
        </div>
      </Card>
    </StudentShell>
  );
}
