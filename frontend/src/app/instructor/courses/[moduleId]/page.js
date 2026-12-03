'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { InstructorShell, PageSkeleton } from '@/components/AppShell';
import { Card } from '@/components/ui';
import { ErrorPanel, prettyProgram } from '@/components/course/ErrorPanel';
import { Markdown } from '@/components/course/Markdown';
import { VideoEmbed, youtubeId } from '@/components/course/VideoEmbed';
import { useFetch } from '@/hooks/useFetch';
import { del, get, post, put } from '@/lib/api';

const inputCls =
  'h-11 w-full rounded-input border border-[#d8d0c4] bg-white px-3 text-sm text-text outline-none focus:border-primary';

function Notice({ kind = 'error', children }) {
  if (!children) return null;
  const cls = kind === 'error'
    ? 'border-danger/20 bg-danger/10 text-danger'
    : 'border-primary/20 bg-primary/10 text-primary';
  const Icon = kind === 'error' ? AlertCircle : CheckCircle2;
  return (
    <div className={`flex items-start gap-2 rounded-input border px-4 py-3 text-sm ${cls}`}>
      <Icon size={16} className="mt-0.5 shrink-0" /> {children}
    </div>
  );
}

/** Two-step delete button: no browser confirm dialogs. */
function DeleteButton({ label, onConfirm }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!armed) {
    return (
      <button type="button" onClick={() => setArmed(true)} className="inline-flex h-9 items-center gap-1.5 rounded-input border border-danger/30 bg-white px-3 text-xs font-extrabold text-danger">
        <Trash2 size={13} /> {label}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-xs font-bold text-danger">Sure?</span>
      <button
        type="button"
        disabled={busy}
        onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); setArmed(false); } }}
        className="inline-flex h-9 items-center gap-1.5 rounded-input bg-danger px-3 text-xs font-extrabold text-white"
      >
        {busy ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />} Delete
      </button>
      <button type="button" onClick={() => setArmed(false)} className="h-9 rounded-input border border-[#d8d0c4] bg-white px-3 text-xs font-extrabold text-text">
        Cancel
      </button>
    </span>
  );
}

function ModuleForm({ module, skills, onSaved }) {
  const [form, setForm] = useState({
    name: module.name,
    code: module.code,
    sequence: module.sequence,
    description: module.description ?? '',
    skill_ids: module.skill_ids ?? [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const toggleSkill = (id) => set('skill_ids', form.skill_ids.includes(id)
    ? form.skill_ids.filter((s) => s !== id)
    : [...form.skill_ids, id]);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved('');
    try {
      await put(`/instructor/courses/modules/${module.id}`, {
        name: form.name,
        code: form.code,
        sequence: Number(form.sequence),
        description: form.description || null,
        skill_ids: form.skill_ids,
      });
      setSaved('Module saved.');
      onSaved();
    } catch (err) {
      setError(err.message || 'Could not save the module');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_1fr_140px]">
      <label className="grid gap-1.5">
        <span className="text-xs font-extrabold uppercase text-muted">Name</span>
        <input className={inputCls} required value={form.name} onChange={(e) => set('name', e.target.value)} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-xs font-extrabold uppercase text-muted">Code</span>
        <input className={inputCls} required value={form.code} onChange={(e) => set('code', e.target.value)} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-xs font-extrabold uppercase text-muted">Position</span>
        <input className={inputCls} type="number" min={1} required value={form.sequence} onChange={(e) => set('sequence', e.target.value)} />
      </label>
      <label className="grid gap-1.5 md:col-span-3">
        <span className="text-xs font-extrabold uppercase text-muted">Description</span>
        <textarea className={`${inputCls} h-20 py-2`} value={form.description} onChange={(e) => set('description', e.target.value)} />
      </label>
      <div className="md:col-span-3">
        <span className="text-xs font-extrabold uppercase text-muted">Skills taught</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {skills.map((s) => {
            const on = form.skill_ids.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSkill(s.id)}
                className={`rounded-badge px-3 py-1.5 text-xs font-extrabold ${on ? 'bg-primary text-white' : 'border border-[#d8d0c4] bg-white text-text'}`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-3 md:col-span-3">
        <Notice>{error}</Notice>
        <Notice kind="ok">{saved}</Notice>
        <div>
          <button type="submit" disabled={saving} className="inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white disabled:opacity-50">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save module
          </button>
        </div>
      </div>
    </form>
  );
}

function LessonEditor({ moduleId, lesson, nextSequence, onDone, onCancel }) {
  const isNew = !lesson;
  const [form, setForm] = useState({
    title: lesson?.title ?? '',
    sequence: lesson?.sequence ?? nextSequence,
    duration_minutes: lesson?.duration_minutes ?? 10,
    video_url: lesson?.video_url ?? '',
    content: lesson?.content ?? '',
  });
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const badVideo = form.video_url && !youtubeId(form.video_url);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      title: form.title,
      sequence: Number(form.sequence),
      duration_minutes: Number(form.duration_minutes),
      video_url: form.video_url.trim() || null,
      content: form.content,
    };
    try {
      if (isNew) await post(`/instructor/courses/modules/${moduleId}/lessons`, body);
      else await put(`/instructor/courses/lessons/${lesson.id}`, body);
      onDone();
    } catch (err) {
      setError(err.message || 'Could not save the lesson');
      setSaving(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-extrabold text-text">{isNew ? 'New lesson' : `Edit: ${lesson.title}`}</h3>
        <button type="button" onClick={onCancel} aria-label="Close editor" className="text-muted hover:text-text"><X size={18} /></button>
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-4 md:grid-cols-[1fr_120px_140px]">
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Title</span>
          <input className={inputCls} required value={form.title} onChange={(e) => set('title', e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Order</span>
          <input className={inputCls} type="number" min={1} required value={form.sequence} onChange={(e) => set('sequence', e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Minutes</span>
          <input className={inputCls} type="number" min={1} required value={form.duration_minutes} onChange={(e) => set('duration_minutes', e.target.value)} />
        </label>
        <label className="grid gap-1.5 md:col-span-3">
          <span className="text-xs font-extrabold uppercase text-muted">YouTube video link (optional)</span>
          <input className={inputCls} value={form.video_url} onChange={(e) => set('video_url', e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
          {badVideo && <span className="text-xs font-bold text-danger">That does not look like a YouTube link.</span>}
        </label>
        <div className="md:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-muted">Lesson content (Markdown: ## headings, **bold**, lists, tables, ```code```)</span>
            <button type="button" onClick={() => setPreview((p) => !p)} className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
              {preview ? <Pencil size={13} /> : <Eye size={13} />} {preview ? 'Edit' : 'Preview'}
            </button>
          </div>
          {preview ? (
            <div className="mt-2 max-h-[520px] overflow-y-auto rounded-input border border-[#d8d0c4] bg-white p-5">
              {form.video_url && !badVideo && <div className="mb-4"><VideoEmbed url={form.video_url} title={form.title} /></div>}
              <Markdown>{form.content || '_Nothing written yet._'}</Markdown>
            </div>
          ) : (
            <textarea
              className={`${inputCls} mt-2 h-80 py-3 font-mono text-[13px] leading-6`}
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder={'## Introduction\nExplain the idea...\n\n### Key takeaways\n- Point one'}
            />
          )}
        </div>
        <div className="grid gap-3 md:col-span-3">
          <Notice>{error}</Notice>
          <div className="flex gap-3">
            <button type="submit" disabled={saving || badVideo} className="inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white disabled:opacity-50">
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {isNew ? 'Add lesson' : 'Save lesson'}
            </button>
            <button type="button" onClick={onCancel} className="h-11 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary">Cancel</button>
          </div>
        </div>
      </form>
    </Card>
  );
}

export default function InstructorModuleEditorPage() {
  const { moduleId } = useParams();
  const router = useRouter();
  const { data, loading, error, reload } = useFetch(
    moduleId ? `/instructor/courses/modules/${moduleId}` : null,
    'Could not load this module',
  );
  const [skills, setSkills] = useState([]);
  const [editing, setEditing] = useState(null); // lesson id, 'new', or null
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    get('/instructor/courses').then((d) => setSkills(d.skills ?? [])).catch(() => setSkills([]));
  }, []);

  if (loading) return <PageSkeleton shell="instructor" />;
  if (error) {
    return (
      <InstructorShell>
        <ErrorPanel error={error} onRetry={reload} backHref="/instructor/courses" backLabel="All courses" />
      </InstructorShell>
    );
  }
  if (!data) return <PageSkeleton shell="instructor" />;

  const { module, lessons = [] } = data;
  const nextSequence = lessons.length ? Math.max(...lessons.map((l) => l.sequence)) + 1 : 1;

  async function deleteModule() {
    setActionError('');
    try {
      await del(`/instructor/courses/modules/${module.id}`);
      router.push('/instructor/courses');
    } catch (err) {
      setActionError(err.message || 'Could not delete the module');
    }
  }

  async function deleteLesson(lessonId) {
    setActionError('');
    try {
      await del(`/instructor/courses/lessons/${lessonId}`);
      reload();
    } catch (err) {
      setActionError(err.message || 'Could not delete the lesson');
    }
  }

  return (
    <InstructorShell eyebrow="Course manager" max="max-w-6xl">
      <Link href="/instructor/courses" className="mt-6 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">
        <ArrowLeft size={15} /> All courses
      </Link>

      <section className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-extrabold uppercase text-primary">
            {prettyProgram(module.program)} · Module {module.sequence}
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-text">{module.name}</h1>
        </div>
        <DeleteButton label="Delete module" onConfirm={deleteModule} />
      </section>
      {actionError && <div className="mt-4"><Notice>{actionError}</Notice></div>}

      <Card className="mt-6 p-6">
        <p className="mb-4 text-[11px] font-extrabold uppercase text-primary">Module details</p>
        <ModuleForm key={module.updated_at ?? module.id} module={module} skills={skills} onSaved={reload} />
      </Card>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold text-text">Lessons ({lessons.length})</h2>
          {editing !== 'new' && (
            <button type="button" onClick={() => setEditing('new')} className="inline-flex h-10 items-center gap-2 rounded-input bg-primary px-4 text-sm font-extrabold text-white">
              <Plus size={15} /> Add lesson
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3">
          {editing === 'new' && (
            <LessonEditor
              moduleId={module.id}
              nextSequence={nextSequence}
              onDone={() => { setEditing(null); reload(); }}
              onCancel={() => setEditing(null)}
            />
          )}
          {lessons.length === 0 && editing !== 'new' && (
            <p className="text-sm text-muted">No lessons yet. Add the first one — students cannot take the module quiz until lessons exist.</p>
          )}
          {lessons.map((lesson) => (
            editing === lesson.id ? (
              <LessonEditor
                key={lesson.id}
                moduleId={module.id}
                lesson={lesson}
                onDone={() => { setEditing(null); reload(); }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <Card key={lesson.id} variant="flat" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-input bg-[#efe8de] font-display font-extrabold text-text">
                    {lesson.sequence}
                  </div>
                  <div>
                    <p className="font-extrabold text-text">{lesson.title}</p>
                    <p className="flex items-center gap-3 text-xs font-bold text-muted">
                      <span className="inline-flex items-center gap-1"><Clock3 size={12} /> {lesson.duration_minutes} min</span>
                      {lesson.video_url && <span className="inline-flex items-center gap-1"><Video size={12} /> Video</span>}
                      <span>{(lesson.content ?? '').length.toLocaleString()} characters</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditing(lesson.id)} className="inline-flex h-9 items-center gap-1.5 rounded-input border border-[#d8d0c4] bg-white px-3 text-xs font-extrabold text-primary">
                    <Pencil size={13} /> Edit
                  </button>
                  <DeleteButton label="Delete" onConfirm={() => deleteLesson(lesson.id)} />
                </div>
              </Card>
            )
          ))}
        </div>
      </section>
    </InstructorShell>
  );
}
