'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  Trophy,
} from 'lucide-react';
import { PageSkeleton, StudentShell } from '@/components/AppShell';
import { Card, ProgressBar } from '@/components/ui';
import { ErrorPanel } from '@/components/course/ErrorPanel';
import { Markdown } from '@/components/course/Markdown';
import { VideoEmbed } from '@/components/course/VideoEmbed';
import { useFetch } from '@/hooks/useFetch';
import { post } from '@/lib/api';
import { EASE_OUT } from '@/lib/constants';

export default function LessonPage() {
  const { lessonId } = useParams();
  const router = useRouter();
  const { data, loading, error, reload } = useFetch(
    lessonId ? `/student/lessons/${lessonId}` : null,
    'Could not load this lesson',
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <StudentShell>
        <ErrorPanel error={error} onRetry={reload} backHref="/student/courses" backLabel="All modules" />
      </StudentShell>
    );
  }
  if (!data) return <PageSkeleton />;

  const { lesson, module, position, previousLessonId, nextLessonId } = data;

  async function markComplete({ goNext }) {
    setSaving(true);
    setSaveError('');
    try {
      if (!lesson.completed) {
        await post(`/student/lessons/${lesson.id}/complete`);
      }
      if (goNext && nextLessonId) router.push(`/student/lessons/${nextLessonId}`);
      else if (goNext) router.push(`/student/courses/${module.id}`);
      else reload();
    } catch (err) {
      setSaveError(err.message || 'Could not save your progress');
    } finally {
      setSaving(false);
    }
  }

  const isLast = !nextLessonId;

  return (
    <StudentShell max="max-w-4xl">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/student/courses/${module.id}`} className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
          <ArrowLeft size={15} /> {module.name}
        </Link>
        <div className="flex items-center gap-3 text-xs font-bold text-muted">
          <span>Lesson {position} of {module.lessonsTotal}</span>
          <ProgressBar value={module.completionPct} className="w-28" />
          <span>{module.completionPct}%</span>
        </div>
      </div>

      <motion.article
        key={lesson.id}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="mt-5"
      >
        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-badge bg-[#efe8de] px-3 py-1 text-xs font-extrabold text-text">
              <Clock3 size={13} /> {lesson.durationMinutes} min
            </span>
            {lesson.completed && (
              <span className="inline-flex items-center gap-1.5 rounded-badge bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
                <CheckCircle2 size={13} /> Completed
              </span>
            )}
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-text">{lesson.title}</h1>

          {lesson.videoUrl && (
            <div className="mt-6">
              <VideoEmbed url={lesson.videoUrl} title={lesson.title} />
              <p className="mt-2 text-xs text-muted">
                Recommended video — watch it alongside the notes below.
              </p>
            </div>
          )}

          <div className="mt-6">
            <Markdown>{lesson.content}</Markdown>
          </div>
        </Card>

        {saveError && (
          <div className="mt-4 flex items-start gap-3 rounded-input border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {previousLessonId ? (
            <Link
              href={`/student/lessons/${previousLessonId}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary"
            >
              <ArrowLeft size={15} /> Previous lesson
            </Link>
          ) : <span />}

          <div className="flex flex-col gap-3 sm:flex-row">
            {!lesson.completed && (
              <button
                type="button"
                disabled={saving}
                onClick={() => markComplete({ goNext: false })}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary disabled:opacity-50"
              >
                <CheckCircle2 size={15} /> Mark as complete
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => markComplete({ goNext: true })}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white disabled:opacity-50"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : isLast ? <Trophy size={15} /> : null}
              {lesson.completed
                ? isLast ? 'Back to module & quiz' : 'Next lesson'
                : isLast ? 'Complete & go to quiz' : 'Complete & next lesson'}
              {!saving && !isLast && <ArrowRight size={15} />}
            </button>
          </div>
        </div>
      </motion.article>
    </StudentShell>
  );
}
