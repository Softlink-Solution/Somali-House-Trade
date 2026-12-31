'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowSquareOut, CaretDown, CaretRight, FileText, ClipboardText,
  GraduationCap, VideoCamera,
} from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { AppShell } from '@/components/app-shell';
import { api, ApiError } from '@/lib/api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

interface ReviewLesson { id: string; title: string; kind: string; durationMin: number | null; isPreview: boolean }
interface ReviewModule { id: string; title: string; sortOrder: number; lessons: ReviewLesson[] }
interface ReviewExam { id: string; title: string; isBank: boolean; passScore: number; _count: { questions: number } }
interface ReviewCourse {
  id: string; slug: string; title: string; status: string;
  approvalNote: string | null; priceCents: number; imageUrl: string | null;
  summary: string | null; description: string | null;
  createdAt: string;
  teacher: { name: string; email: string };
  modules: ReviewModule[];
  exams: ReviewExam[];
}

const KIND_ICON: Record<string, typeof VideoCamera> = {
  VIDEO: VideoCamera, PDF: FileText, TEXT: FileText, QUIZ: GraduationCap,
};

function StatusBadge({ status, locale }: { status: string; locale: Locale }) {
  const key = status === 'PENDING_REVIEW' ? 'wf.pending'
    : status === 'PUBLISHED' ? 'wf.published'
    : status === 'REJECTED' ? 'wf.rejected' : 'wf.draft';
  return <Badge variant="outline">{t(locale, key)}</Badge>;
}

export default function AdminReviewPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const [courses, setCourses] = useState<ReviewCourse[] | null>(null);
  const [filter, setFilter] = useState('PENDING_REVIEW');
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ course: ReviewCourse; action: 'approve' | 'reject' | 'unpublish' } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    api<ReviewCourse[]>(`/admin/courses?status=${filter}`)
      .then(setCourses)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'err'));
  }, [filter]);

  useEffect(() => { setLocale(readLocale()); reload(); }, [reload]);

  async function act() {
    if (!dialog) return;
    setBusy(true);
    try {
      if (dialog.action === 'unpublish') {
        await api(`/admin/courses/${dialog.course.id}/unpublish`, { method: 'POST' });
      } else {
        await api(`/admin/courses/${dialog.course.id}/review`, {
          method: 'POST',
          body: JSON.stringify({ action: dialog.action, note: note.trim() || undefined }),
        });
      }
      setDialog(null);
      setNote('');
      reload();
    } catch (e) {
      alert(e instanceof ApiError ? e.message : 'err');
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <AppShell titleKey="wf.review_queue">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-red-600">{error}</div>
      </AppShell>
    );
  }
  if (!courses) {
    return (
      <AppShell titleKey="wf.review_queue">
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>
      </AppShell>
    );
  }

  const filters = ['PENDING_REVIEW', 'PUBLISHED', 'REJECTED', 'DRAFT'];
  const needsNote = dialog?.action === 'approve' || dialog?.action === 'reject';
  const isPending = dialog?.course.status === 'PENDING_REVIEW';

  return (
    <AppShell titleKey="wf.review_queue">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-bold transition-colors',
                filter === f ? 'bg-navy text-white' : 'border border-border bg-card text-muted hover:text-ink',
              )}
            >
              {t(locale, `wf.${f === 'PENDING_REVIEW' ? 'pending' : f === 'PUBLISHED' ? 'published' : f === 'REJECTED' ? 'rejected' : 'draft'}`)}
            </button>
          ))}
        </div>

        {courses.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'wf.no_queue')}</p>
        ) : (
          <ul className="space-y-3">
            {courses.map((c) => {
              const expanded = open === c.id;
              const lessons = c.modules.flatMap((m) => m.lessons);
              const exams = c.exams.filter((e) => !e.isBank);
              return (
                <li key={c.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : c.id)}
                    className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-surface/60"
                  >
                    {expanded ? <CaretDown className="h-4 w-4 shrink-0 text-muted" /> : <CaretRight className="h-4 w-4 shrink-0 text-muted" />}
                    {c.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.imageUrl} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-surface text-muted"><FileText className="h-5 w-5" /></span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{c.title}</p>
                      <p className="truncate text-xs text-muted">
                        {c.teacher.name} · {lessons.length} {t(locale, 'bld.lessons_count')} · {exams.length} {t(locale, 'ex.title')}
                      </p>
                    </div>
                    <StatusBadge status={c.status} locale={locale} />
                  </button>

                  {expanded && (
                    <div className="border-t border-border px-5 py-4">
                      {c.summary && <p className="mb-3 text-sm text-ink/80">{c.summary}</p>}
                      {c.description && (
                        <p className="mb-4 line-clamp-4 whitespace-pre-line text-[13px] leading-relaxed text-muted">{c.description}</p>
                      )}
                      {c.approvalNote && (
                        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] font-semibold text-amber-800">
                          {t(locale, 'wf.returned_reason')}: {c.approvalNote}
                        </p>
                      )}

                      {/* curriculum preview */}
                      <div className="mb-4 space-y-2">
                        {c.modules.map((m) => (
                          <div key={m.id} className="rounded-xl border border-border/70 bg-surface/50 px-4 py-3">
                            <p className="text-xs font-bold uppercase tracking-wide text-muted">{m.title}</p>
                            <ul className="mt-1.5 space-y-1">
                              {m.lessons.map((l) => {
                                const Icon = KIND_ICON[l.kind] ?? FileText;
                                return (
                                  <li key={l.id} className="flex items-center gap-2 text-[13px] text-ink">
                                    <Icon className="h-3.5 w-3.5 shrink-0 text-muted" />
                                    <span className="min-w-0 flex-1 truncate">{l.title}</span>
                                    {l.durationMin != null && <span className="text-[11px] text-muted">{l.durationMin}m</span>}
                                    {l.isPreview && <Badge variant="outline" className="text-[10px]">{t(locale, 'bld.preview')}</Badge>}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                        {c.modules.length === 0 && (
                          <p className="text-[13px] text-muted">{t(locale, 'bld.empty_modules')}</p>
                        )}
                      </div>

                      {/* exams preview */}
                      {exams.length > 0 && (
                        <div className="mb-4 flex flex-wrap gap-2">
                          {exams.map((e) => (
                            <span key={e.id} className="inline-flex items-center gap-1.5 rounded-full bg-tint-blue px-3 py-1.5 text-[11px] font-bold text-blue">
                              <ClipboardText className="h-3.5 w-3.5" />
                              {e.title} · {e._count.questions} {t(locale, 'wf.questions')} · {e.passScore}%
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`/courses/${c.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-xs font-bold text-ink hover:bg-surface"
                        >
                          <ArrowSquareOut className="h-3.5 w-3.5" /> {t(locale, 'wf.view_public')}
                        </a>
                        {isPending && (
                          <>
                            <Button size="sm" onClick={() => { setDialog({ course: c, action: 'approve' }); setNote(''); }}>
                              {t(locale, 'wf.approve')}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setDialog({ course: c, action: 'reject' }); setNote(''); }}>
                              {t(locale, 'wf.return_course')}
                            </Button>
                          </>
                        )}
                        {c.status === 'PUBLISHED' && (
                          <Button size="sm" variant="outline" className="text-red-600" onClick={() => { setDialog({ course: c, action: 'unpublish' }); setNote(''); }}>
                            {t(locale, 'wf.unpublish')}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {dialog?.action === 'approve' ? t(locale, 'wf.approve')
                : dialog?.action === 'reject' ? t(locale, 'wf.return_course')
                : t(locale, 'wf.unpublish')} — {dialog?.course.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {dialog?.action === 'unpublish' ? (
              <p className="text-sm text-muted">
                {t(locale, 'wf.unpublish')}: {dialog.course.title} — {t(locale, 'wf.draft')}
              </p>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-muted">
                  {dialog?.action === 'approve' ? t(locale, 'wf.approval_note') : t(locale, 'wf.return_note')}
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-ink outline-none transition-shadow focus:ring-2 focus:ring-blue/30"
                />
                {needsNote && <p className="mt-1 text-[11px] text-muted">{t(locale, 'wf.note_required')}</p>}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setDialog(null)}>{t(locale, 'common.cancel')}</Button>
              <Button
                onClick={act}
                disabled={busy || (needsNote && !note.trim())}
                variant={dialog?.action === 'reject' || dialog?.action === 'unpublish' ? 'destructive' : 'primary'}
              >
                {dialog?.action === 'approve' ? t(locale, 'wf.approve')
                  : dialog?.action === 'reject' ? t(locale, 'wf.return_course')
                  : t(locale, 'wf.unpublish')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
