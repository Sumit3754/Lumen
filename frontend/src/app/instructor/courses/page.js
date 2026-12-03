'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, BookOpen, Clock3, Library, Loader2, Plus, X } from 'lucide-react';
import { EmptyState, InstructorShell, PageSkeleton } from '@/components/AppShell';
import { Card } from '@/components/ui';
import { ErrorPanel, prettyProgram } from '@/components/course/ErrorPanel';
import { useFetch } from '@/hooks/useFetch';
import { post } from '@/lib/api';

const inputCls =
  'h-11 w-full rounded-input border border-[#d8d0c4] bg-white px-3 text-sm text-text outline-none focus:border-primary';

function slugify(text) {
  return String(text).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function NewModuleForm({ programs, skills, defaultProgram, onCancel }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    code: '',
    program: defaultProgram ?? programs[0] ?? '',
    newProgram: '',
    description: '',
    skill_ids: [],
  });
  const [codeTouched, setCodeTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const program = form.program === '__new__' ? slugify(form.newProgram) : form.program;

  function set(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === 'name' && !codeTouched) next.code = slugify(value);
      return next;
    });
  }

  function toggleSkill(id) {
    setForm((f) => ({
      ...f,
      skill_ids: f.skill_ids.includes(id) ? f.skill_ids.filter((s) => s !== id) : [...f.skill_ids, id],
    }));
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await post('/instructor/courses/modules', {
        name: form.name,
        code: form.code,
        program,
        sequence: Number(form.sequence),
        description: form.description || null,
        skill_ids: form.skill_ids,
      });
      router.push(`/instructor/courses/${created.id}`);
    } catch (err) {
      setError(err.message || 'Could not create the module');
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-extrabold text-text">New module</h2>
        <button type="button" onClick={onCancel} aria-label="Close" className="text-muted hover:text-text">
          <X size={18} />
        </button>
      </div>
      <form onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Module name</span>
          <input className={inputCls} required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Data Visualisation with Python" />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Code (unique)</span>
          <input
            className={inputCls}
            required
            value={form.code}
            onChange={(e) => { setCodeTouched(true); set('code', e.target.value); }}
            placeholder="da-data-visualisation"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-extrabold uppercase text-muted">Program</span>
          <select className={inputCls} value={form.program} onChange={(e) => set('program', e.target.value)}>
            {programs.map((p) => <option key={p} value={p}>{prettyProgram(p)}</option>)}
            <option value="__new__">+ New program…</option>
          </select>
        </label>
        {form.program === '__new__' ? (
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold uppercase text-muted">New program name</span>
            <input className={inputCls} required value={form.newProgram} onChange={(e) => set('newProgram', e.target.value)} placeholder="Web Development Bootcamp" />
          </label>
        ) : (
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold uppercase text-muted">Position in program</span>
            <input className={inputCls} type="number" min={1} required value={form.sequence ?? ''} onChange={(e) => set('sequence', e.target.value)} placeholder="e.g. 7" />
          </label>
        )}
        {form.program === '__new__' && (
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold uppercase text-muted">Position in program</span>
            <input className={inputCls} type="number" min={1} required value={form.sequence ?? ''} onChange={(e) => set('sequence', e.target.value)} placeholder="1" />
          </label>
        )}
        <label className="grid gap-1.5 md:col-span-2">
          <span className="text-xs font-extrabold uppercase text-muted">Description</span>
          <textarea className={`${inputCls} h-24 py-2`} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="What students will learn in this module" />
        </label>
        <div className="md:col-span-2">
          <span className="text-xs font-extrabold uppercase text-muted">Skills this module teaches (used by quizzes and the skill map)</span>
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
        {error && (
          <div className="flex items-start gap-2 rounded-input border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger md:col-span-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" disabled={saving || !program} className="inline-flex h-11 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white disabled:opacity-50">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            Create module
          </button>
          <button type="button" onClick={onCancel} className="h-11 rounded-input border border-[#d8d0c4] bg-white px-5 text-sm font-extrabold text-primary">
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function InstructorCoursesPage() {
  const { data, loading, error, reload } = useFetch('/instructor/courses', 'Could not load courses');
  const [creating, setCreating] = useState(false);
  const [activeProgram, setActiveProgram] = useState(null);

  const programs = useMemo(() => (data?.programs ?? []).map((p) => p.program), [data]);
  const selected = activeProgram ?? programs[0];
  const current = data?.programs?.find((p) => p.program === selected);

  if (loading) return <PageSkeleton shell="instructor" />;
  if (error) {
    return (
      <InstructorShell>
        <ErrorPanel error={error} onRetry={reload} />
      </InstructorShell>
    );
  }

  return (
    <InstructorShell eyebrow="Course manager">
      <section className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-badge bg-primary/10 px-3 py-1.5 text-[11px] font-extrabold uppercase text-primary">
            <Library size={13} /> Courses
          </div>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.96] text-text">Programs &amp; modules</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Add modules, write lessons in Markdown, attach YouTube videos and choose which skills each module trains.
            Gemini builds every module quiz from the lessons you write.
          </p>
        </div>
        {!creating && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-input bg-primary px-5 text-sm font-extrabold text-white"
          >
            <Plus size={15} /> New module
          </button>
        )}
      </section>

      {creating && (
        <section className="mt-6">
          <NewModuleForm
            programs={programs}
            skills={data?.skills ?? []}
            defaultProgram={selected}
            onCancel={() => setCreating(false)}
          />
        </section>
      )}

      <section className="mt-8 flex flex-wrap gap-2">
        {programs.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setActiveProgram(p)}
            className={`h-10 rounded-badge px-4 text-sm font-extrabold ${p === selected ? 'bg-primary text-white' : 'border border-[#d8d0c4] bg-white text-text'}`}
          >
            {prettyProgram(p)}
          </button>
        ))}
      </section>

      <section className="mt-5 grid gap-3">
        {!current?.modules?.length ? (
          <EmptyState icon={Library} title="No modules" copy="Create the first module for a program." />
        ) : current.modules.map((m) => (
          <Link key={m.id} href={`/instructor/courses/${m.id}`}>
            <Card variant="flat" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-primary font-display text-lg font-extrabold text-white">
                  {m.sequence}
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-text">{m.name}</p>
                  <p className="text-xs font-bold text-muted">{m.code}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {m.skills.slice(0, 3).map((s) => (
                  <span key={s.id} className="rounded-badge bg-[#efe8de] px-2.5 py-1 text-xs font-bold text-text">{s.name}</span>
                ))}
                <span className="inline-flex items-center gap-1 rounded-badge bg-primary/10 px-2.5 py-1 text-xs font-extrabold text-primary">
                  <BookOpen size={12} /> {m.lessonCount} lessons
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
                  <Clock3 size={12} /> {m.totalMinutes} min
                </span>
                <ArrowRight size={15} className="text-primary" />
              </div>
            </Card>
          </Link>
        ))}
      </section>
    </InstructorShell>
  );
}
