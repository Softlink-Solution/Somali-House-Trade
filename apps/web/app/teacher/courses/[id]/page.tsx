'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowDown, ArrowUp, FileText, GraduationCap,
  Plus, Trash, VideoCamera, PencilSimple, ClipboardText,
} from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { AppShell } from '@/components/app-shell';
import { ApiError } from '@/lib/api';
import {
  addLesson, addModule, createExam, deleteExam, deleteLesson, deleteModule,
  getBuilder, getExams, submitCourse,
  updateLesson, updateModule,
  type BuilderData, type BuilderLesson, type BuilderModule, type LessonInput,
  type TeacherExam,
} from '@/lib/teacher-api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const KINDS = ['VIDEO', 'PDF', 'TEXT', 'QUIZ'] as const;
const KIND_ICON: Record<string, typeof VideoCamera> = {
  VIDEO: VideoCamera, PDF: FileText, TEXT: FileText, QUIZ: GraduationCap,
};

function KindBadge({ kind, locale }: { kind: string; locale: Locale }) {
  const Icon = KIND_ICON[kind] ?? FileText;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-muted">
      <Icon className="h-3 w-3" /> {t(locale, `bld.kind_${kind}`)}
    </span>
  );
}

function LessonDialog({
  open, onClose, onSaved, moduleId, lesson, locale,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  moduleId: string;
  lesson: BuilderLesson | null; // null = create
  locale: Locale;
}) {
  const [form, setForm] = useState<LessonInput>({
    title: '', kind: 'VIDEO', durationMin: null, videoUrl: '', content: '', isPreview: false,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    setForm(lesson
      ? {
          title: lesson.title, kind: lesson.kind, durationMin: lesson.durationMin,
          videoUrl: lesson.videoUrl ?? '', content: lesson.content ?? '', isPreview: lesson.isPreview,
        }
      : { title: '', kind: 'VIDEO', durationMin: null, videoUrl: '', content: '', isPreview: false });
  }, [open, lesson]);

  async function save() {
    if (!form.title.trim()) return;
    setBusy(true);
    setErr('');
    const payload: LessonInput = {
      title: form.title.trim(),
      kind: form.kind,
      durationMin: form.durationMin && form.durationMin > 0 ? form.durationMin : null,
      videoUrl: form.videoUrl?.trim() || null,
      content: form.content?.trim() || null,
      isPreview: !!form.isPreview,
    };
    try {
      if (lesson) await updateLesson(lesson.id, payload);
      else await addLesson(moduleId, payload);
      onSaved();
      onClose();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
    } finally {
      setBusy(false);
    }
  }

  const field = 'w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-ink outline-none transition-shadow focus:ring-2 focus:ring-blue/30';

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading">
            {lesson ? t(locale, 'bld.edit') : t(locale, 'bld.add_lesson')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.lesson_title')}</label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-11" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.kind')}</label>
              <Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v })}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {KINDS.map((k) => <SelectItem key={k} value={k}>{t(locale, `bld.kind_${k}`)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.duration')}</label>
              <Input
                type="number" min={0}
                value={form.durationMin ?? ''}
                onChange={(e) => setForm({ ...form, durationMin: e.target.value ? Number(e.target.value) : null })}
                className="h-11"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.video_url')}</label>
            <Input
              value={form.videoUrl ?? ''}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              placeholder="https://youtube.com/watch?v=…"
              className="h-11"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.content')}</label>
            <textarea
              value={form.content ?? ''}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              rows={3}
              className={field}
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-ink">
            <Checkbox
              checked={!!form.isPreview}
              onCheckedChange={(v) => setForm({ ...form, isPreview: v === true })}
            />
            {t(locale, 'bld.preview')}
          </label>
          {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={onClose}>{t(locale, 'common.cancel')}</Button>
            <Button onClick={save} disabled={busy || !form.title.trim()}>
              {t(locale, 'common.save')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Two-click delete: first click arms, second confirms. */
function DeleteButton({ onConfirm, locale, label }: { onConfirm: () => Promise<void>; locale: Locale; label?: string }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!armed) { setArmed(true); return; }
        setBusy(true);
        try { await onConfirm(); } finally { setBusy(false); setArmed(false); }
      }}
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors',
        armed ? 'bg-red-600 text-white' : 'text-muted hover:bg-surface hover:text-red-600',
      )}
    >
      <Trash className="h-3.5 w-3.5" />
      {armed ? t(locale, 'bld.delete') + '?' : label ?? t(locale, 'bld.delete')}
    </button>
  );
}

export default function CourseBuilderPage() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const [locale, setLocale] = useState<Locale>('en');
  const [data, setData] = useState<BuilderData | null>(null);
  const [error, setError] = useState('');
  const [newModule, setNewModule] = useState('');
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [moduleDraft, setModuleDraft] = useState('');
  const [lessonDialog, setLessonDialog] = useState<{ moduleId: string; lesson: BuilderLesson | null } | null>(null);
  const [exams, setExams] = useState<TeacherExam[]>([]);
  const [examDialog, setExamDialog] = useState(false);
  const [examForm, setExamForm] = useState({ title: '', isBank: false });
  const [examBusy, setExamBusy] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);

  const reload = useCallback(() => {
    getBuilder(courseId).then(setData).catch((e) => setError(e instanceof ApiError ? e.message : 'err'));
    getExams(courseId).then(setExams).catch(() => setExams([]));
  }, [courseId]);

  useEffect(() => { setLocale(readLocale()); reload(); }, [reload]);

  async function swapModule(modules: BuilderModule[], idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= modules.length) return;
    const a = modules[idx], b = modules[j];
    await Promise.all([
      updateModule(a.id, { sortOrder: b.sortOrder }),
      updateModule(b.id, { sortOrder: a.sortOrder }),
    ]);
    reload();
  }

  async function swapLesson(mod: BuilderModule, lessons: BuilderLesson[], idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= lessons.length) return;
    const a = lessons[idx], b = lessons[j];
    await Promise.all([
      updateLesson(a.id, { sortOrder: b.sortOrder }),
      updateLesson(b.id, { sortOrder: a.sortOrder }),
    ]);
    reload();
  }

  async function addModuleSubmit() {
    const title = newModule.trim();
    if (!title) return;
    await addModule(courseId, title);
    setNewModule('');
    reload();
  }

  async function saveModuleTitle(mod: BuilderModule) {
    const title = moduleDraft.trim();
    setEditingModule(null);
    if (!title || title === mod.title) return;
    await updateModule(mod.id, { title });
    reload();
  }

  async function removeModule(mod: BuilderModule) {
    try {
      await deleteModule(mod.id);
    } catch (e) {
      alert(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
      return;
    }
    reload();
  }

  async function removeLesson(lesson: BuilderLesson) {
    try {
      await deleteLesson(lesson.id);
    } catch (e) {
      alert(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
      return;
    }
    reload();
  }

  async function createExamSubmit() {
    const title = examForm.title.trim();
    if (!title) return;
    setExamBusy(true);
    try {
      const created = await createExam(courseId, { title, isBank: examForm.isBank });
      setExamDialog(false);
      setExamForm({ title: '', isBank: false });
      window.location.href = `/teacher/exams/${created.id}`;
    } catch (e) {
      alert(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
    } finally {
      setExamBusy(false);
    }
  }

  async function submitForReview() {
    setSubmitBusy(true);
    try {
      await submitCourse(courseId);
      reload();
    } catch (e) {
      alert(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
    } finally {
      setSubmitBusy(false);
    }
  }

  async function removeExam(exam: TeacherExam) {
    try {
      await deleteExam(exam.id);
      reload();
    } catch (e) {
      alert(e instanceof ApiError ? e.message : t(locale, 'widget.load_error'));
    }
  }

  if (error) {
    return (
      <AppShell titleKey="bld.title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-red-600">{error}</div>
      </AppShell>
    );
  }
  if (!data) {
    return (
      <AppShell titleKey="bld.title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>
      </AppShell>
    );
  }

  const modules = [...data.modules].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <AppShell titleKey="bld.title">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link href="/teacher/courses" className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-blue">
              <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
            </Link>
            <h1 className="truncate font-heading text-2xl font-bold tracking-tight text-ink">{data.course.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">{data.course.status}</Badge>
              {(data.course.status === 'DRAFT' || data.course.status === 'REJECTED') && (
                <Button size="sm" onClick={submitForReview} disabled={submitBusy}>
                  {t(locale, 'wf.submit')}
                </Button>
              )}
            </div>
            {data.course.status === 'REJECTED' && data.course.approvalNote && (
              <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] font-semibold text-red-700">
                {t(locale, 'wf.returned_reason')}: {data.course.approvalNote}
              </p>
            )}
          </div>
        </div>

        {/* modules */}
        <div className="space-y-4">
          {modules.length === 0 && (
            <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
              {t(locale, 'bld.empty_modules')}
            </p>
          )}
          {modules.map((mod, mi) => {
            const lessons = [...mod.lessons].sort((a, b) => a.sortOrder - b.sortOrder);
            return (
              <section key={mod.id} className="rounded-2xl border border-border bg-card">
                <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3.5">
                  {editingModule === mod.id ? (
                    <>
                      <Input
                        value={moduleDraft}
                        onChange={(e) => setModuleDraft(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') saveModuleTitle(mod); if (e.key === 'Escape') setEditingModule(null); }}
                        className="h-9 max-w-xs"
                        autoFocus
                      />
                      <Button size="sm" onClick={() => saveModuleTitle(mod)}>{t(locale, 'common.save')}</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingModule(null)}>{t(locale, 'common.cancel')}</Button>
                    </>
                  ) : (
                    <>
                      <h2 className="font-heading text-base font-bold text-ink">{mod.title}</h2>
                      <span className="text-xs text-muted">({lessons.length})</span>
                      <div className="ml-auto flex items-center gap-1">
                        <button type="button" title={t(locale, 'bld.move_up')} disabled={mi === 0}
                          onClick={() => swapModule(modules, mi, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface disabled:opacity-30">
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button type="button" title={t(locale, 'bld.move_down')} disabled={mi === modules.length - 1}
                          onClick={() => swapModule(modules, mi, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface disabled:opacity-30">
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button type="button" title={t(locale, 'bld.edit')}
                          onClick={() => { setEditingModule(mod.id); setModuleDraft(mod.title); }}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-blue">
                          <PencilSimple className="h-4 w-4" />
                        </button>
                        <DeleteButton locale={locale} onConfirm={() => removeModule(mod)} />
                      </div>
                    </>
                  )}
                </div>

                <ul className="divide-y divide-border/60">
                  {lessons.map((l, li) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                      <KindBadge kind={l.kind} locale={locale} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{l.title}</p>
                        <p className="text-[11px] text-muted">
                          {l.durationMin != null ? `${l.durationMin} min` : ''}
                          {l.isPreview ? ` · ${t(locale, 'bld.preview')}` : ''}
                          {(l._count?.progress ?? 0) > 0 ? ` · ${l._count!.progress} ${t(locale, 'bld.students_hint')}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" title={t(locale, 'bld.move_up')} disabled={li === 0}
                          onClick={() => swapLesson(mod, lessons, li, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface disabled:opacity-30">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" title={t(locale, 'bld.move_down')} disabled={li === lessons.length - 1}
                          onClick={() => swapLesson(mod, lessons, li, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface disabled:opacity-30">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" title={t(locale, 'bld.edit')}
                          onClick={() => setLessonDialog({ moduleId: mod.id, lesson: l })}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-blue">
                          <PencilSimple className="h-3.5 w-3.5" />
                        </button>
                        <DeleteButton locale={locale} onConfirm={() => removeLesson(l)} />
                      </div>
                    </li>
                  ))}
                  {lessons.length === 0 && (
                    <li className="px-5 py-4 text-sm text-muted">{t(locale, 'common.empty')}</li>
                  )}
                </ul>
                <div className="border-t border-border/60 px-5 py-3">
                  <Button
                    size="sm" variant="outline"
                    onClick={() => setLessonDialog({ moduleId: mod.id, lesson: null })}
                  >
                    <Plus className="mr-1.5 h-4 w-4" /> {t(locale, 'bld.add_lesson')}
                  </Button>
                </div>
              </section>
            );
          })}
        </div>

        {/* exams */}
        <section className="rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
            <div>
              <h2 className="font-heading text-sm font-bold text-ink">{t(locale, 'ex.title')}</h2>
              <p className="text-[11px] text-muted">{t(locale, 'ex.required_for_completion')}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setExamDialog(true)}>
              <Plus className="mr-1.5 h-4 w-4" /> {t(locale, 'ex.add')}
            </Button>
          </div>
          {exams.length === 0 ? (
            <p className="px-5 py-5 text-sm text-muted">{t(locale, 'ex.no_exams')}</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {exams.map((ex) => (
                <li key={ex.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <ClipboardText className="h-5 w-5 shrink-0 text-blue" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/teacher/exams/${ex.id}`} className="truncate text-sm font-semibold text-ink hover:text-blue">
                      {ex.title}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {t(locale, 'ex.questions')}: {ex._count?.questions ?? 0} · {t(locale, 'ex.attempts')}: {ex._count?.attempts ?? 0}
                      {ex.isBank ? ` · ${t(locale, 'ex.bank')}` : ''}
                      {` · ${t(locale, 'ex.pass_score')}: ${ex.passScore}% · ${t(locale, 'ex.max_attempts')}: ${ex.maxAttempts}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link href={`/teacher/exams/${ex.id}`}>
                      <Button size="sm" variant="outline">{t(locale, 'ex.manage')}</Button>
                    </Link>
                    {!ex.isBank && (
                      <DeleteButton locale={locale} onConfirm={() => removeExam(ex)} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* add module */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 p-4">
          <Input
            value={newModule}
            onChange={(e) => setNewModule(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addModuleSubmit(); }}
            placeholder={t(locale, 'bld.module_title')}
            className="h-11 max-w-sm flex-1"
          />
          <Button onClick={addModuleSubmit} disabled={!newModule.trim()}>
            <Plus className="mr-1.5 h-4 w-4" /> {t(locale, 'bld.add_module')}
          </Button>
        </div>
      </div>

      {lessonDialog && (
        <LessonDialog
          open
          onClose={() => setLessonDialog(null)}
          onSaved={reload}
          moduleId={lessonDialog.moduleId}
          lesson={lessonDialog.lesson}
          locale={locale}
        />
      )}

      <Dialog open={examDialog} onOpenChange={setExamDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">{t(locale, 'ex.add')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.title')}</label>
              <Input
                value={examForm.title}
                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                className="h-11"
                autoFocus
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm font-semibold text-ink">
              <Checkbox
                checked={examForm.isBank}
                onCheckedChange={(v) => setExamForm({ ...examForm, isBank: v === true })}
              />
              {t(locale, 'ex.bank')}
            </label>
            <p className="text-xs text-muted">{t(locale, 'ex.bank_hint')}</p>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setExamDialog(false)}>{t(locale, 'common.cancel')}</Button>
              <Button onClick={createExamSubmit} disabled={examBusy || !examForm.title.trim()}>
                {t(locale, 'common.save')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
