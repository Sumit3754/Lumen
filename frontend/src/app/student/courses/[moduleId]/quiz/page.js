'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { StudentShell } from '@/components/AppShell';
import { Card } from '@/components/ui';
import { ErrorPanel } from '@/components/course/ErrorPanel';
import { QuizReview } from '@/components/course/QuizReview';
import { post } from '@/lib/api';
import { EASE_OUT } from '@/lib/constants';

function Generating() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <Loader2 size={36} className="animate-spin text-primary" />
      <p className="font-display text-2xl font-extrabold text-text">Gemini is writing your quiz…</p>
      <p className="max-w-sm text-sm leading-6 text-muted">
        A fresh set of questions is created from this module&apos;s lessons. This usually takes a few seconds.
      </p>
    </div>
  );
}

function Result({ result, moduleId, onRetake }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_OUT }}
      className="mt-8 overflow-hidden rounded-input border border-[#ded7cd] bg-white/74 shadow-[0_24px_80px_rgba(45,37,24,0.08)] backdrop-blur-2xl"
    >
      <div className={`p-6 text-white sm:p-8 ${result.passed ? 'bg-primary' : 'bg-[#8a4b1d]'}`}>
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase text-white/70">
          <Trophy size={14} className="text-accent" />
          {result.passed ? 'Module quiz passed' : 'Not passed yet'}
        </div>
        <h1 className="mt-4 font-display text-6xl font-extrabold">{result.score}%</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-white/85">
          {result.passed
            ? `Great work — ${result.module?.name ?? 'this module'} is ${result.module?.completionPct ?? 100}% complete.`
            : `You need ${result.passScore}% to pass. Review the explanations below and take a new quiz.`}
        </p>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-8">
        <div className="rounded-input border border-[#ded7cd] bg-white/80 p-5">
          <p className="font-display text-4xl font-extrabold text-text">{result.correctAnswers}/{result.totalQuestions}</p>
          <p className="mt-1 text-xs font-bold uppercase text-muted">Correct</p>
        </div>
        <div className="rounded-input border border-[#ded7cd] bg-white/80 p-5 sm:col-span-2">
          <p className="text-xs font-bold uppercase text-muted">Skills updated</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(result.skillUpdates ?? []).map((s) => (
              <span key={s.skillId} className="rounded-badge bg-primary/10 px-3 py-1.5 text-xs font-extrabold text-primary">
                {s.name}: {Math.round(s.proficiency * 100)}%
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#ded7cd] p-6 sm:p-8">
        <p className="mb-4 text-[11px] font-extrabold uppercase text-primary">Question review</p>
        <QuizReview review={result.review} />
      </div>

      <div className="flex flex-col gap-3 border-t border-[#ded7cd] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <Link
          href={`/student/courses/${moduleId}`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary"
        >
          <ArrowLeft size={15} /> Back to module
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row">
          {!result.passed && (
            <Link
              href="/student/companion"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary"
            >
              <MessageSquareText size={15} /> Ask the AI companion
            </Link>
          )}
          {result.passed ? (
            <Link
              href="/student/courses"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
            >
              Next module <ArrowRight size={15} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
            >
              <RefreshCw size={15} /> Take a new quiz
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}

export default function ModuleQuizPage() {
  const { moduleId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const start = useCallback(() => {
    if (!moduleId) return;
    setLoading(true);
    setError('');
    setResult(null);
    setQuiz(null);
    post(`/student/modules/${moduleId}/quiz/start`)
      .then((data) => {
        setQuiz(data);
        setAnswers(Array(data.questions?.length ?? 0).fill(null));
      })
      .catch((err) => setError(err.message || 'Could not start the quiz'))
      .finally(() => setLoading(false));
  }, [moduleId]);

  // Generate once per module visit (React dev mode runs effects twice)
  const startedFor = useRef(null);
  useEffect(() => {
    if (!moduleId || startedFor.current === moduleId) return;
    startedFor.current = moduleId;
    start();
  }, [moduleId, start]);

  const answered = answers.filter((a) => a !== null).length;
  const complete = useMemo(() => answers.length > 0 && answers.every((a) => a !== null), [answers]);

  async function submit() {
    if (!quiz || !complete) return;
    setSubmitting(true);
    setError('');
    try {
      const data = await post(`/student/modules/${moduleId}/quiz/submit`, {
        sessionId: quiz.sessionId,
        answers,
      });
      setResult(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Could not submit the quiz');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StudentShell max="max-w-5xl">
      {loading && <Generating />}
      {!loading && error && !quiz && !result && (
        <ErrorPanel error={error} onRetry={start} backHref={`/student/courses/${moduleId}`} backLabel="Back to module" />
      )}
      {result && <Result result={result} moduleId={moduleId} onRetake={start} />}

      {!loading && quiz && !result && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="mt-8 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]"
        >
          <aside className="h-fit rounded-input border border-[#ded7cd] bg-primary p-6 text-white shadow-[0_24px_80px_rgba(45,37,24,0.12)] lg:sticky lg:top-6">
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase text-white/70">
              <Sparkles size={14} className="text-accent" />
              {quiz.source === 'gemini' ? 'Generated by Gemini AI' : 'Practice question bank'}
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight">{quiz.moduleName}</h1>
            <p className="mt-4 text-sm leading-7 text-white/80">
              Module quiz · pass mark {quiz.passScore}%. Your result is saved to your quiz history and updates your skills.
            </p>
            <div className="mt-6 rounded-input border border-white/20 bg-white/10 p-4">
              <p className="font-display text-4xl font-extrabold">{answered}/{answers.length}</p>
              <p className="mt-1 text-xs font-bold uppercase text-white/70">Answered</p>
            </div>
          </aside>

          <Card className="overflow-hidden">
            {error && (
              <div className="mx-5 mt-5 flex items-start gap-3 rounded-input border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex flex-col gap-5 p-5">
              {quiz.questions.map((question, qi) => (
                <div key={`${qi}-${question.question}`} className="rounded-input border border-[#ded7cd] bg-white/80 p-4">
                  <p className="text-sm font-extrabold leading-6 text-text">{qi + 1}. {question.question}</p>
                  <div className="mt-4 grid gap-2">
                    {question.options.map((option, oi) => {
                      const selected = answers[qi] === oi;
                      return (
                        <button
                          key={`${oi}-${option}`}
                          type="button"
                          onClick={() => setAnswers((cur) => { const n = [...cur]; n[qi] = oi; return n; })}
                          className={`flex items-center justify-between gap-3 rounded-input border px-4 py-3 text-left text-sm font-bold transition-colors ${
                            selected ? 'border-primary bg-primary text-white' : 'border-[#d8d0c4] bg-white text-text hover:border-primary/40'
                          }`}
                        >
                          <span>{option}</span>
                          {selected && <CheckCircle2 size={16} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t border-[#ded7cd] p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">{complete ? 'Ready to submit.' : 'Answer every question to submit.'}</p>
              <button
                type="button"
                disabled={!complete || submitting}
                onClick={submit}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white disabled:opacity-50"
              >
                {submitting ? 'Submitting…' : 'Submit quiz'}
                {submitting ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
              </button>
            </div>
          </Card>
        </motion.section>
      )}
    </StudentShell>
  );
}
