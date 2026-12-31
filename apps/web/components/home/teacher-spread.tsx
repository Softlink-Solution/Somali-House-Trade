'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CaretDown, CaretLeft, CaretRight, Eye, Play } from '@phosphor-icons/react';
import { t, tc, type Locale } from '@/lib/i18n';
import type { CourseCardData, Teacher, TeacherDetail } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCover } from '@/components/public/course-cover';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

const LEVEL_ORDER = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
type LevelFilter = 'all' | (typeof LEVEL_ORDER)[number];
const FILTERS: LevelFilter[] = ['all', ...LEVEL_ORDER];

function fmtDuration(minutes: number, locale: Locale): string {
  if (minutes <= 0) return '';
  if (minutes < 60) return `${minutes} ${t(locale, 'pub.minutes')}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m} ${t(locale, 'pub.minutes')}` : `${h}h`;
}

/** Faint candlestick chart pattern for the navy teacher card. */
function ChartPattern() {
  const candles = [34, 52, 44, 66, 58, 78, 70, 88, 80, 96];
  return (
    <svg className="absolute inset-0 h-full w-full opacity-[0.14]" preserveAspectRatio="none" viewBox="0 0 300 200" aria-hidden>
      {[40, 80, 120, 160].map((y) => (
        <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="#7CC4FF" strokeWidth="0.6" />
      ))}
      {candles.map((h, i) => {
        const x = 18 + i * 28;
        const bh = 18 + (i % 4) * 9;
        const up = i % 3 !== 1;
        return (
          <g key={i}>
            <line x1={x} y1={200 - h - 12} x2={x} y2={200 - h + bh} stroke={up ? '#34D399' : '#FF5C6C'} strokeWidth="1.4" />
            <rect x={x - 6} y={200 - h} width="12" height={bh} fill={up ? '#34D399' : '#FF5C6C'} rx="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

function CourseActions({ course, locale }: { course: CourseCardData; locale: Locale }) {
  return (
    <div className="mt-3 flex items-center gap-2">
      <Link
        href={`/courses/${course.slug}`}
        className="inline-flex items-center gap-1.5 rounded-md border border-navy/20 px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-navy transition-colors hover:border-navy/50 hover:bg-navy/5"
      >
        <Eye className="h-3.5 w-3.5" weight="bold" />
        {t(locale, 'pub.preview')}
      </Link>
      <Link
        href={`/learn/${course.slug}`}
        className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-blue"
      >
        <Play className="h-3.5 w-3.5" weight="fill" />
        {t(locale, 'pub.start_course')}
      </Link>
    </div>
  );
}

/**
 * Teacher section — light cards layout. Left: navy profile card with
 * chart pattern, photo/initial, specialty chips (filter courses),
 * clamped bio, real counts, profile + beginner CTAs. Right: course
 * card carousel ordered Beginner → Advanced with arrows, keyboard,
 * swipe and progress bar.
 */
export function TeacherSpread({
  locale,
  teachers,
  details,
  courseMeta,
}: {
  locale: Locale;
  teachers: Teacher[];
  details: TeacherDetail[];
  courseMeta: Record<string, { lessons: number; minutes: number }>;
}) {
  const reduce = useReducedMotion();
  const [teacherId, setTeacherId] = useState(teachers[0]?.id ?? '');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [topic, setTopic] = useState<string | null>(null);
  const [bioOpen, setBioOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);

  const teacher = teachers.find((x) => x.id === teacherId) ?? teachers[0] ?? null;
  const detail = details.find((d) => d.id === teacher?.id) ?? details[0] ?? null;

  const allCourses = useMemo(
    () => (detail?.courseGroups ?? []).flatMap((g) => g.courses),
    [detail],
  );
  const topics = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of allCourses) seen.set(c.category.slug, c.category.name);
    return [...seen.entries()].map(([slug, name]) => ({ slug, name }));
  }, [allCourses]);

  const sorted = useMemo(
    () =>
      [...allCourses].sort(
        (a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level),
      ),
    [allCourses],
  );
  const filtered = useMemo(
    () =>
      sorted.filter(
        (c) =>
          (levelFilter === 'all' || c.level === levelFilter) &&
          (!topic || c.category.slug === topic),
      ),
    [sorted, levelFilter, topic],
  );
  const beginner = sorted.find((c) => c.level === 'BEGINNER') ?? null;
  const totalLessons = allCourses.reduce((a, c) => a + (courseMeta[c.slug]?.lessons ?? 0), 0);
  const bioLong = (teacher?.bio?.length ?? 0) > 220;

  if (!teacher) return null;

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('article');
    const step = card ? card.offsetWidth + 16 : 320;
    el.scrollBy({ left: dir * step * 2, behavior: reduce ? 'auto' : 'smooth' });
  };
  const onTrackScroll = () => {
    const el = trackRef.current;
    if (!el || !progRef.current) return;
    const max = el.scrollWidth - el.clientWidth;
    progRef.current.style.transform = `scaleX(${max > 0 ? el.scrollLeft / max : 0})`;
  };
  const onTrackKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollByCard(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByCard(-1); }
  };

  return (
    <section className="relative border-t border-navy/10 bg-surface px-4 py-4 text-[#001B52] sm:px-6 sm:py-4">
      <div className="mx-auto max-w-[1560px]">
        {/* header */}
        <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-3 font-mono text-[13px] font-semibold uppercase tracking-[0.24em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              {t(locale, 'pub.spot_title')}
            </p>
            <h2 className="mt-1 font-heading text-[clamp(1.4rem,min(2.6vw,4.2vh),2rem)] font-extrabold leading-[1.05] tracking-tight">
              {t(locale, 'pub.spot_sub')}
            </h2>
          </div>
          {/* teacher selector — appears when more teachers exist */}
          {teachers.length > 1 && (
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t(locale, 'pub.teachers_title')}>
              {teachers.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={x.id === teacher.id}
                  onClick={() => { setTeacherId(x.id); setTopic(null); setLevelFilter('all'); }}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.08em] transition-colors',
                    x.id === teacher.id ? 'border-navy bg-navy text-white' : 'border-slate-300 text-slate-600 hover:border-navy/50',
                  )}
                >
                  {x.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[32%_68%] lg:gap-5">
          {/* ===== teacher profile card ===== */}
          <div className="relative overflow-hidden rounded-xl bg-[#001B52] text-white shadow-[0_20px_50px_-20px_rgba(0,27,82,0.5)]">
            <ChartPattern />
            <div className="relative p-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#DC8E06]/60 bg-[#0B1B33]">
                  {teacher.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={teacher.avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-heading text-2xl font-extrabold text-[#DC8E06]">
                      {teacher.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-xl font-extrabold tracking-tight">{teacher.name}</h3>
                  {teacher.headline && (
                    <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold text-[#FBBF24]">{teacher.headline}</p>
                  )}
                </div>
              </div>

              {/* specialty chips — also filter the course carousel */}
              {topics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {topics.map((tp) => {
                    const on = topic === tp.slug;
                    return (
                      <button
                        key={tp.slug}
                        type="button"
                        onClick={() => setTopic(on ? null : tp.slug)}
                        aria-pressed={on}
                        className={cn(
                          'rounded-full border px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-[0.06em] transition-colors',
                          on ? 'border-[#DC8E06] bg-[#DC8E06] text-navy' : 'border-white/25 text-white/75 hover:border-white/60 hover:text-white',
                        )}
                      >
                        {tp.name}
                      </button>
                    );
                  })}
                </div>
              )}

              {teacher.bio && (
                <div className="mt-2.5">
                  <p className={cn('text-[13px] leading-relaxed text-white/70', !bioOpen && bioLong && 'line-clamp-3')}>
                    {teacher.bio}
                  </p>
                  {bioLong && (
                    <button
                      type="button"
                      onClick={() => setBioOpen((v) => !v)}
                      className="mt-2 inline-flex items-center gap-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]"
                      aria-expanded={bioOpen}
                    >
                      {bioOpen ? t(locale, 'pub.read_less') : t(locale, 'pub.read_more')}
                      <CaretDown className={cn('h-3.5 w-3.5 transition-transform', bioOpen && 'rotate-180')} weight="bold" />
                    </button>
                  )}
                </div>
              )}

              {/* real counts */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-2.5 font-mono text-[13px] font-semibold text-white/60">
                <span>{tc(locale, 'pub.courses_count', teacher.courseCount || allCourses.length)}</span>
                {topics.length > 0 && <span>{tc(locale, 'pub.categories_count', topics.length)}</span>}
                {totalLessons > 0 && <span>{tc(locale, 'pub.lessons', totalLessons)}</span>}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={`/teachers/${teacher.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DC8E06]/60 px-3 py-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.1em] text-[#FBBF24] transition-colors hover:bg-[#DC8E06]/10"
                >
                  {t(locale, 'pub.view_full_profile')}
                  <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
                </Link>
                {beginner && (
                  <Link
                    href={`/learn/${beginner.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#DC8E06] px-3 py-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.1em] text-navy transition-colors hover:bg-[#b87705]"
                  >
                    <Play className="h-3.5 w-3.5" weight="fill" />
                    {t(locale, 'pub.start_beginner')}
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* ===== course carousel ===== */}
          <div className="flex min-w-0 flex-col">
            <div className="mb-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label={t(locale, 'pub.filters')}>
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={levelFilter === f}
                  onClick={() => setLevelFilter(f)}
                  className={cn(
                    'whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[13px] font-bold uppercase tracking-[0.08em] transition-colors',
                    levelFilter === f ? 'border-navy bg-navy text-white' : 'border-slate-300 text-slate-600 hover:border-navy/50',
                  )}
                >
                  {f === 'all' ? t(locale, 'pub.level_all') : t(locale, `pub.level_${f}`)}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <p className="rounded-lg border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
                {t(locale, 'pub.no_results')}
              </p>
            ) : (
              <div className="relative">
                <div
                  ref={trackRef}
                  onScroll={onTrackScroll}
                  onKeyDown={onTrackKey}
                  tabIndex={0}
                  className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  aria-label={t(locale, 'pub.courses_title')}
                >
                  {filtered.map((c, i) => {
                    const meta = courseMeta[c.slug];
                    const dur = meta ? fmtDuration(meta.minutes, locale) : '';
                    return (
                      <motion.article
                        key={c.id}
                        layout={!reduce}
                        initial={reduce ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: reduce ? 0 : Math.min(i * 0.06, 0.4), ease: EASE }}
                        className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_10px_30px_-18px_rgba(0,27,82,0.3)] transition-transform duration-300 hover:-translate-y-1 sm:w-[280px] 2xl:w-[calc((100%-2rem)/3)]"
                      >
                        <Link href={`/courses/${c.slug}`} className="relative block overflow-hidden" aria-label={c.title}>
                          <CourseCover
                            slug={c.slug}
                            icon={c.category.icon}
                            imageUrl={c.imageUrl}
                            alt={c.title}
                            className="aspect-video w-full transition-transform duration-500 group-hover:scale-[1.04]"
                            iconClassName="h-10 w-10"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col p-3">
                          <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                            {String(i + 1).padStart(2, '0')} · {c.category.name} · {t(locale, `pub.level_${c.level}`)}
                            {c.language ? ` · ${c.language}` : ''}
                          </p>
                          <h3 className="mt-1 line-clamp-2 font-heading text-[15px] font-bold leading-snug text-[#001B52]">
                            {c.title}
                          </h3>
                          {c.summary && (
                            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{c.summary}</p>
                          )}
                          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 font-mono text-[13px] text-slate-600">
                            {meta && meta.lessons > 0 && <span>{tc(locale, 'pub.lessons', meta.lessons)}</span>}
                            {dur && <span>{dur}</span>}
                            <span className="font-heading text-[15px] font-bold text-[#001B52]">
                              {formatPrice(c.priceCents, locale)}
                            </span>
                          </div>
                          <CourseActions course={c} locale={locale} />
                        </div>
                      </motion.article>
                    );
                  })}
                </div>

                {/* arrows + progress */}
                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    aria-label={t(locale, 'pub.page_prev')}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 text-navy transition-colors hover:border-navy/60 hover:bg-navy/5"
                  >
                    <CaretLeft className="h-4 w-4" weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    aria-label={t(locale, 'pub.page_next')}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 text-navy transition-colors hover:border-navy/60 hover:bg-navy/5"
                  >
                    <CaretRight className="h-4 w-4" weight="bold" />
                  </button>
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-navy/10">
                    <div ref={progRef} className="h-full w-full origin-left bg-[#DC8E06]" style={{ transform: 'scaleX(0)' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
