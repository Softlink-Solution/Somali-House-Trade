'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle, Plus, Trash } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { AppShell } from '@/components/app-shell';
import { ApiError } from '@/lib/api';
import {
  addQuestion, deleteExam, deleteQuestion, getExam, getExams,
  importQuestions, updateExam, updateQuestion,
  type ExamQuestion, type TeacherExam,
} from '@/lib/teacher-api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const field = 'w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-ink outline-none transition-shadow focus:ring-2 focus:ring-blue/30';

export default function ExamBuilderPage() {
  const params = useParams<{ examId: string }>();
  const examId = params.examId;
  const [locale, setLocale] = useState<Locale>('en');
  const [exam, setExam] = useState<TeacherExam | null>(null);
  const [banks, setBanks] = useState<TeacherExam[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // config draft
  const [cfg, setCfg] = useState({ title: '', passScore: 70, maxAttempts: 3, cooldownHours: 24, timeLimitMin: '' as string | number, isBank: false });
  const [cfgDirty, setCfgDirty] = useState(false);

  // question dialog
  const [qOpen, setQOpen] = useState(false);
  const [qEdit, setQEdit] = useState<ExamQuestion | null>(null);
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState('');
  const [qCorrect, setQCorrect] = useState(0);

  const reload = useCallback(() => {
    getExam(examId).then((e) => {
      setExam(e);
      setCfg({
        title: e.title, passScore: e.passScore, maxAttempts: e.maxAttempts,
        cooldownHours: e.cooldownHours, timeLimitMin: e.timeLimitMin ?? '', isBank: e.isBank,
      });
      setCfgDirty(false);
    }).catch((er) => setError(er instanceof ApiError ? er.message : 'err'));
  }, [examId]);

  useEffect(() => {
    setLocale(readLocale());
    reload();
    getExam(examId)
      .then((e) => getExams(e.courseId))
      .then((all) => setBanks(all.filter((b) => b.isBank && b.id !== examId)))
      .catch(() => {});
  }, [reload, examId]);

  async function saveCfg() {
    setBusy(true);
    try {
      await updateExam(examId, {
        title: cfg.title.trim(),
        passScore: Number(cfg.passScore),
        maxAttempts: Number(cfg.maxAttempts),
        cooldownHours: Number(cfg.cooldownHours),
        timeLimitMin: cfg.timeLimitMin === '' ? null : Number(cfg.timeLimitMin),
        isBank: cfg.isBank,
      });
      reload();
    } catch (er) { setError(er instanceof ApiError ? er.message : 'err'); }
    finally { setBusy(false); }
  }

  async function removeExam() {
    try {
      await deleteExam(examId);
      window.location.href = '/teacher/courses';
    } catch (er) {
      alert(er instanceof ApiError ? er.message : t(locale, 'widget.load_error'));
    }
  }

  function openQuestion(q: ExamQuestion | null) {
    setQEdit(q);
    setQText(q?.text ?? '');
    setQOptions(q ? q.options.join('\n') : '');
    setQCorrect(q?.correctIndex ?? 0);
    setQOpen(true);
  }

  async function saveQuestion() {
    const options = qOptions.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!qText.trim() || options.length < 2) return;
    setBusy(true);
    try {
      if (qEdit) await updateQuestion(qEdit.id, { text: qText.trim(), options, correctIndex: qCorrect });
      else await addQuestion(examId, { text: qText.trim(), options, correctIndex: qCorrect });
      setQOpen(false);
      reload();
    } catch (er) { setError(er instanceof ApiError ? er.message : 'err'); }
    finally { setBusy(false); }
  }

  async function removeQuestion(q: ExamQuestion) {
    try { await deleteQuestion(q.id); reload(); }
    catch (er) { alert(er instanceof ApiError ? er.message : 'err'); }
  }

  async function doImport(sourceExamId: string) {
    try { await importQuestions(examId, sourceExamId); reload(); }
    catch (er) { alert(er instanceof ApiError ? er.message : 'err'); }
  }

  if (error) {
    return (
      <AppShell titleKey="ex.title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-red-600">{error}</div>
      </AppShell>
    );
  }
  if (!exam) {
    return (
      <AppShell titleKey="ex.title">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>
      </AppShell>
    );
  }

  const questions = [...(exam.questions ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const optionCount = qOptions.split('\n').map((s) => s.trim()).filter(Boolean).length;

  return (
    <AppShell titleKey="ex.title">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link href="/teacher/courses" className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-blue">
              <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="truncate font-heading text-2xl font-bold tracking-tight text-ink">{exam.title}</h1>
              {exam.isBank && <Badge variant="outline">{t(locale, 'ex.bank')}</Badge>}
            </div>
            <p className="mt-1 text-[13px] text-muted">
              {t(locale, 'ex.questions')}: {questions.length} · {t(locale, 'ex.attempts')}: {exam._count?.attempts ?? 0}
            </p>
          </div>
          {!exam.isBank && (
            <Button variant="outline" size="sm" onClick={removeExam} className="text-red-600">
              <Trash className="mr-1.5 h-4 w-4" /> {t(locale, 'ex.delete')}
            </Button>
          )}
        </div>

        {exam.isBank && (
          <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-[13px] font-semibold text-ink">
            {t(locale, 'ex.bank_hint')}
          </p>
        )}

        {/* config */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 font-heading text-sm font-bold text-ink">{t(locale, 'ex.edit')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'bld.lesson_title')}</span>
              <Input value={cfg.title} onChange={(e) => { setCfg({ ...cfg, title: e.target.value }); setCfgDirty(true); }} className="h-11" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.pass_score')}</span>
              <Input type="number" min={0} max={100} value={cfg.passScore}
                onChange={(e) => { setCfg({ ...cfg, passScore: Number(e.target.value) }); setCfgDirty(true); }} className="h-11" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.max_attempts')}</span>
              <Input type="number" min={1} max={20} value={cfg.maxAttempts}
                onChange={(e) => { setCfg({ ...cfg, maxAttempts: Number(e.target.value) }); setCfgDirty(true); }} className="h-11" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.cooldown')}</span>
              <Input type="number" min={0} max={720} value={cfg.cooldownHours}
                onChange={(e) => { setCfg({ ...cfg, cooldownHours: Number(e.target.value) }); setCfgDirty(true); }} className="h-11" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.time_limit')}</span>
              <Input type="number" min={1} max={600} placeholder="—"
                value={cfg.timeLimitMin}
                onChange={(e) => { setCfg({ ...cfg, timeLimitMin: e.target.value }); setCfgDirty(true); }} className="h-11" />
            </label>
            <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-ink">
              <input type="checkbox" checked={cfg.isBank}
                onChange={(e) => { setCfg({ ...cfg, isBank: e.target.checked }); setCfgDirty(true); }}
                className="h-4 w-4 accent-blue" />
              {t(locale, 'ex.bank')}
            </label>
          </div>
          {cfgDirty && (
            <div className="mt-4 flex justify-end">
              <Button onClick={saveCfg} disabled={busy || !cfg.title.trim()}>{t(locale, 'common.save')}</Button>
            </div>
          )}
        </section>

        {/* questions */}
        <section className="rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
            <h2 className="font-heading text-sm font-bold text-ink">{t(locale, 'ex.questions')}</h2>
            <div className="flex items-center gap-2">
              {!exam.isBank && banks.length > 0 && (
                <Select onValueChange={doImport}>
                  <SelectTrigger className="h-9 w-52 text-xs"><SelectValue placeholder={t(locale, 'ex.import_bank')} /></SelectTrigger>
                  <SelectContent>
                    {banks.filter((b) => b.id !== exam.id).map((b) => (
                      <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button size="sm" onClick={() => openQuestion(null)}>
                <Plus className="mr-1.5 h-4 w-4" /> {t(locale, 'ex.add_question')}
              </Button>
            </div>
          </div>
          {questions.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">{t(locale, 'ex.no_questions')}</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {questions.map((q, i) => (
                <li key={q.id} className="flex items-start gap-3 px-5 py-4">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-bold text-muted">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{q.text}</p>
                    <ol className="mt-1.5 space-y-0.5">
                      {q.options.map((o, oi) => (
                        <li key={oi} className={cn('text-xs', oi === q.correctIndex ? 'font-bold text-blue' : 'text-muted')}>
                          {oi === q.correctIndex && <CheckCircle className="mr-1 inline h-3 w-3" />}
                          {o}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => openQuestion(q)}>{t(locale, 'bld.edit')}</Button>
                    <Button size="sm" variant="outline" className="text-red-600" onClick={() => removeQuestion(q)}>
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Dialog open={qOpen} onOpenChange={setQOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">{qEdit ? t(locale, 'bld.edit') : t(locale, 'ex.add_question')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.question_text')}</label>
              <textarea value={qText} onChange={(e) => setQText(e.target.value)} rows={2} className={field} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.options')}</label>
              <textarea value={qOptions} onChange={(e) => setQOptions(e.target.value)} rows={4} className={field} placeholder={'Option A\nOption B\nOption C\nOption D'} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted">{t(locale, 'ex.correct')}</label>
              <Select value={String(qCorrect)} onValueChange={(v) => setQCorrect(Number(v))}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from({ length: Math.max(2, optionCount) }, (_, i) => (
                    <SelectItem key={i} value={String(i)}>{i + 1}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setQOpen(false)}>{t(locale, 'common.cancel')}</Button>
              <Button onClick={saveQuestion} disabled={busy || !qText.trim() || optionCount < 2}>{t(locale, 'common.save')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
