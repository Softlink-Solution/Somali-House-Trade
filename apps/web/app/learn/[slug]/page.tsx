'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowSquareOut, CheckCircle, Circle, ClipboardText, FileText, Lock,
  MonitorPlay, Play, VideoCamera,
} from '@phosphor-icons/react';
import { t, ti, type Locale } from '@sth/shared';
import { AppShell } from '@/components/app-shell';
import { EnrollButton } from '@/components/public/enroll-button';
import { youtubeId } from '@/components/public/lesson-play';
import {
  getCourseExams, getLearnCourse, markLesson,
  type CourseExam, type LearnCourseDetail, type LearnLesson,
} from '@/lib/learn-api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

function Player({ lesson, locale }: { lesson: LearnLesson; locale: Locale }) {
  const [loaded, setLoaded] = useState(false);
  const id = lesson.videoUrl ? youtubeId(lesson.videoUrl) : null;

  if (lesson.locked) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-navy p-6 text-center">
        <Lock className="h-8 w-8 text-gold" weight="duotone" />
        <p className="text-sm font-semibold text-white/80">{t(locale, 'learn.locked')}</p>
      </div>
    );
  }
  if (id) {
    if (!loaded) {
      return (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="group relative flex aspect-video w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-navy"
          aria-label={`${t(locale, 'pub.play_video')}: ${lesson.title}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_90%_at_20%_10%,rgba(1,120,215,0.5),transparent_60%),radial-gradient(45%_80%_at_85%_90%,rgba(220,142,6,0.35),transparent_60%)]" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-transform group-hover:scale-105">
            <Play className="ml-1 h-7 w-7" weight="fill" />
          </span>
          <span className="relative max-w-[85%] truncate text-sm font-semibold text-white/85">{lesson.title}</span>
        </button>
      );
    }
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={lesson.title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  if (lesson.content?.startsWith('http')) {
    return (
      <a
        href={lesson.content}
        target="_blank"
        rel="noreferrer"
        className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center transition-colors hover:bg-surface"
      >
        <FileText className="h-8 w-8 text-blue" weight="duotone" />
        <span className="text-sm font-semibold text-ink">{t(locale, 'learn.source_page')}</span>
        <span className="flex items-center gap-1 text-xs text-muted"><ArrowSquareOut className="h-3.5 w-3.5" />{lesson.content}</span>
      </a>
    );
  }
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center">
      <FileText className="h-8 w-8 text-muted" weight="duotone" />
      <p className="text-sm text-muted">{t(locale, 'learn.no_video')}</p>
      {lesson.content && <p className="max-w-md text-sm leading-relaxed text-ink/80">{lesson.content}</p>}
    </div>
  );
}

function LearnPlayer({ slug }: { slug: string }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [data, setData] = useState<LearnCourseDetail | null>(null);
  const [error, setError] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exams, setExams] = useState<CourseExam[]>([]);

  useEffect(() => { setLocale(readLocale()); }, []);

  const load = useCallback(() => {
    getLearnCourse(slug)
      .then((d) => {
        setData(d);
        const all = d.modules.flatMap((m) => m.lessons);
        const firstOpen = all.find((l) => !l.locked) ?? all[0];
        setSelectedId((cur) => cur ?? firstOpen?.id ?? null);
      })
      .catch(() => setError(true));
  }, [slug]);

  useEffect(load, [load]);

  useEffect(() => {
    if (!data?.enrolled || !data.course.id) return;
    getCourseExams(data.course.id).then(setExams).catch(() => setExams([]));
  }, [data?.enrolled, data?.course.id]);

  const lessons = useMemo(() => data?.modules.flatMap((m) => m.lessons) ?? [], [data]);
  const selected = lessons.find((l) => l.id === selectedId) ?? null;
  const doneCount = lessons.filter((l) => l.completedAt).length;

  async function toggleComplete(lesson: LearnLesson) {
    if (!data?.enrolled || saving) return;
    setSaving(true);
    try {
      const res = await markLesson(lesson.id, { completed: !lesson.completedAt });
      setData((d) => d && ({
        ...d,
        modules: d.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) =>
            l.id === lesson.id ? { ...l, completedAt: res.completedAt, positionSec: res.positionSec } : l,
          ),
        })),
      }));
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">
        {t(locale, 'widget.load_error')}
      </div>
    );
  }
  if (!data) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">{t(locale, 'common.loading')}</div>;
  }

  const { course } = data;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link href="/learn" className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-blue">
            <ArrowLeft className="h-4 w-4" /> {t(locale, 'learn.my_courses')}
          </Link>
          <h1 className="truncate font-heading text-xl font-bold tracking-tight text-ink min-[768px]:text-2xl">{course.title}</h1>
          <p className="mt-1 text-[13px] text-muted">
            {ti(locale, 'learn.progress', { done: String(doneCount), total: String(lessons.length) })} · {pct}%
            {data.enrollmentStatus === 'COMPLETED' && <span className="ml-2 font-semibold text-green-text">{t(locale, 'learn.course_done')}</span>}
          </p>
        </div>
        {!data.enrolled && course.priceCents === 0 && (
          <EnrollButton slug={slug} locale={locale} className="w-auto min-w-[180px]" />
        )}
      </div>

      {data.enrolled && exams.length > 0 && (
        <section className="rounded-2xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-bold text-ink">{t(locale, 'ex.title')}</h2>
            <p className="mt-0.5 text-[11px] text-muted">{t(locale, 'ex.required_for_completion')}</p>
          </div>
          <ul className="divide-y divide-border/60">
            {exams.map((ex) => {
              const status = ex.passed
                ? { label: t(locale, 'ex.result_pass'), cls: 'bg-green-100 text-green-800' }
                : ex.attemptsLeft <= 0
                  ? { label: t(locale, 'ex.result_fail'), cls: 'bg-surface text-muted' }
                  : ex.cooldownUntil
                    ? { label: t(locale, 'ex.cooldown_wait').replace('{time}', new Date(ex.cooldownUntil).toLocaleString(locale === 'so' ? 'so-SO' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })), cls: 'bg-amber-100 text-amber-800' }
                    : { label: ti(locale, 'ex.attempts_left', { n: String(ex.attemptsLeft) }), cls: 'bg-tint-blue text-blue' };
              return (
                <li key={ex.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <ClipboardText className="h-5 w-5 shrink-0 text-blue" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{ex.title}</p>
                    <p className="text-[11px] text-muted">
                      {ex.questionCount} {t(locale, 'ex.questions').toLowerCase()} · {t(locale, 'ex.pass_score')}: {ex.passScore}%
                      {ex.bestScore != null && ` · ${t(locale, 'ex.score')}: ${ex.bestScore}%`}
                      {ex.timeLimitMin != null && ` · ${ex.timeLimitMin} min`}
                    </p>
                  </div>
                  <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', status.cls)}>{status.label}</span>
                  {!ex.passed && ex.attemptsLeft > 0 && !ex.cooldownUntil && (
                    <Link
                      href={`/learn/exams/${ex.id}`}
                      className={cn(
                        'flex h-9 items-center rounded-full px-4 text-xs font-bold transition-colors',
                        ex.inProgressAttemptId ? 'border border-blue bg-tint-blue text-blue' : 'bg-blue text-white hover:bg-blue/90',
                      )}
                    >
                      {ex.inProgressAttemptId ? t(locale, 'ex.resume') : t(locale, 'ex.start')}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 min-[1024px]:grid-cols-[minmax(0,1fr)_360px]">
        {/* player column */}
        <div className="min-w-0 space-y-4">
          {selected ? (
            <>
              <Player key={selected.id} lesson={selected} locale={locale} />
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                      {selected.kind === 'VIDEO' ? t(locale, 'pub.play_video') : selected.kind}
                      {selected.durationMin ? ` · ${selected.durationMin} min` : ''}
                    </p>
                    <h2 className="mt-1 font-heading text-lg font-bold text-ink">{selected.title}</h2>
                  </div>
                  {data.enrolled && !selected.locked && (
                    <button
                      type="button"
                      onClick={() => toggleComplete(selected)}
                      disabled={saving}
                      className={cn(
                        'flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors',
                        selected.completedAt
                          ? 'border border-border bg-surface text-ink hover:bg-border/40'
                          : 'bg-blue text-white hover:bg-blue/90',
                        saving && 'opacity-60',
                      )}
                    >
                      <CheckCircle className="h-4 w-4" weight={selected.completedAt ? 'fill' : 'duotone'} />
                      {selected.completedAt ? t(locale, 'learn.completed_badge') : t(locale, 'learn.mark_complete')}
                    </button>
                  )}
                </div>
                {selected.content && !selected.content.startsWith('http') && (
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink/80">{selected.content}</p>
                )}
              </div>
            </>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
              {t(locale, 'learn.select_lesson')}
            </div>
          )}
        </div>

        {/* curriculum sidebar */}
        <aside className="min-w-0">
          <div className="rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-heading text-base font-bold text-ink">{t(locale, 'pub.course_content')}</h2>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-3">
              {data.modules.map((m) => (
                <div key={m.id} className="mb-2">
                  <p className="px-2 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-muted">{m.title}</p>
                  <ul>
                    {m.lessons.map((l) => {
                      const active = l.id === selectedId;
                      return (
                        <li key={l.id}>
                          <button
                            type="button"
                            onClick={() => !l.locked && setSelectedId(l.id)}
                            disabled={l.locked}
                            className={cn(
                              'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors',
                              active ? 'bg-tint-blue text-blue' : 'text-ink hover:bg-surface',
                              l.locked && 'cursor-not-allowed opacity-60',
                            )}
                          >
                            {l.completedAt ? (
                              <CheckCircle className="h-4 w-4 shrink-0 text-green-text" weight="fill" />
                            ) : l.locked ? (
                              <Lock className="h-4 w-4 shrink-0 text-muted" />
                            ) : l.kind === 'VIDEO' ? (
                              <VideoCamera className="h-4 w-4 shrink-0 text-muted" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-muted" />
                            )}
                            <span className="min-w-0 flex-1 truncate font-medium">{l.title}</span>
                            {l.durationMin != null && <span className="shrink-0 text-[11px] text-muted">{l.durationMin}m</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function LearnCoursePage() {
  const params = useParams<{ slug: string }>();
  return (
    <AppShell titleKey="page.learn">
      <LearnPlayer slug={params.slug} />
    </AppShell>
  );
}
