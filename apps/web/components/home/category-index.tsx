'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Eye, Play } from '@phosphor-icons/react';
import { t, ti, type Locale } from '@/lib/i18n';
import type { Category, CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCover } from '@/components/public/course-cover';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

const LEVEL_ORDER = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
type LevelFilter = 'all' | (typeof LEVEL_ORDER)[number];
const FILTERS: LevelFilter[] = ['all', ...LEVEL_ORDER];

/** Distinct accent + subtle chart sparkline per category. */
const PALETTE = [
  { hex: '#0178D7', soft: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-600' },
  { hex: '#7C3AED', soft: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-600' },
  { hex: '#B45309', soft: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-600' },
  { hex: '#047857', soft: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-600' },
  { hex: '#BE123C', soft: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-600' },
];
const SLUG_ACCENT: Record<string, number> = {
  'forex-basics': 0,
  'smart-money-ict': 1,
  'supply-demand': 2,
  'fundamental-analysis': 2,
  'risk-management-psychology': 3,
  'trading-plans-systems': 4,
  'prop-firms': 4,
  'brokers-platforms': 0,
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Deterministic mini candlestick/sparkline pattern per category. */
function Sparkline({ seed, stroke, className }: { seed: string; stroke: string; className?: string }) {
  const h = hash(seed);
  const pts: string[] = [];
  let y = 12 + (h % 8);
  for (let i = 0; i <= 12; i++) {
    y = Math.max(3, Math.min(21, y + (((h >> (i % 12)) & 7) - 3) * 2));
    pts.push(`${(i / 12) * 100},${y}`);
  }
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className={className} aria-hidden>
      <polyline points={pts.join(' ')} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function levelRange(courses: CourseCardData[], locale: Locale): string | null {
  const lv = courses.map((c) => LEVEL_ORDER.indexOf(c.level)).filter((i) => i >= 0);
  if (!lv.length) return null;
  const lo = Math.min(...lv);
  const hi = Math.max(...lv);
  const a = t(locale, `pub.level_${LEVEL_ORDER[lo]}`);
  const b = t(locale, `pub.level_${LEVEL_ORDER[hi]}`);
  return lo === hi ? a : `${a} – ${b}`;
}

function CourseActions({ course, locale }: { course: CourseCardData; locale: Locale }) {
  return (
    <div className="mt-2.5 flex items-center gap-2">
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
 * Course index — light-theme category browser matching the hero.
 * Left: five selectors with sliding navy indicator. Right: showcase
 * panel for the active category. Selection persists in ?cat=.
 */
export function CategoryIndex({
  locale,
  categories,
  coursesByCategory,
}: {
  locale: Locale;
  categories: Category[];
  coursesByCategory: Record<string, CourseCardData[]>;
}) {
  const reduce = useReducedMotion();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const listRef = useRef<HTMLDivElement>(null);

  const active = categories.find((c) => c.slug === activeSlug) ?? categories[0] ?? null;

  // restore selection from URL once categories arrive
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('cat');
    if (c && categories.some((x) => x.slug === c)) setActiveSlug(c);
  }, [categories]);

  const select = (slug: string) => {
    setActiveSlug(slug);
    setLevelFilter('all');
    const u = new URL(window.location.href);
    u.searchParams.set('cat', slug);
    window.history.replaceState(null, '', u);
  };

  // arrow-key navigation across selectors
  const onNavKey = (e: KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const idx = categories.findIndex((c) => c.slug === active?.slug);
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = categories[(idx + dir + categories.length) % categories.length];
    if (!next) return;
    select(next.slug);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[data-cat]')[categories.indexOf(next)]?.focus();
  };

  const accentOf = (cat: Category, i: number) => PALETTE[SLUG_ACCENT[cat.slug] ?? i % PALETTE.length];

  const filtered = useMemo(() => {
    if (!active) return [];
    const all = coursesByCategory[active.slug] ?? [];
    return levelFilter === 'all' ? all : all.filter((c) => c.level === levelFilter);
  }, [active, coursesByCategory, levelFilter]);

  if (!active) return null;
  const accent = accentOf(active, categories.indexOf(active));

  return (
    <section className="relative border-t border-navy/10 bg-surface px-4 py-5 text-navy sm:px-6 sm:py-6">
      <div className="mx-auto max-w-[1560px]">
        {/* header row */}
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 sm:mb-4">
          <div>
            <p className="flex items-center gap-3 font-mono text-[13px] font-semibold uppercase tracking-[0.24em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              {t(locale, 'pub.index_kicker')}
            </p>
            <h2 className="mt-1.5 font-heading text-[clamp(1.5rem,min(2.8vw,4.6vh),2.2rem)] font-extrabold leading-[1.05] tracking-tight">
              {t(locale, 'pub.cats_title')}
            </h2>
          </div>
          <Link
            href="/courses"
            className="group inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-blue"
          >
            {t(locale, 'pub.view_all_courses')}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[35%_65%] lg:gap-6">
          {/* ===== selectors — desktop list ===== */}
          <div
            ref={listRef}
            role="listbox"
            aria-label={t(locale, 'pub.cats_title')}
            onKeyDown={onNavKey}
            className="relative hidden flex-col gap-1.5 lg:flex"
          >
            {categories.map((cat, i) => {
              const isActive = cat.slug === active.slug;
              const courses = coursesByCategory[cat.slug] ?? [];
              const acc = accentOf(cat, i);
              const range = levelRange(courses, locale);
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  data-cat
                  onClick={() => select(cat.slug)}
                  className={cn(
                    'relative flex items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors',
                    isActive ? 'text-white' : 'text-navy hover:bg-white/70',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="cat-indicator"
                      className="absolute inset-0 rounded-xl bg-navy"
                      transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}
                    />
                  )}
                  <span className={cn('relative h-9 w-9 shrink-0 overflow-hidden rounded-lg', isActive ? 'ring-1 ring-white/25' : 'ring-1 ring-navy/10')}>
                    <CourseCover slug={cat.slug} icon={cat.icon} imageUrl={cat.imageUrl} alt="" className="h-full w-full" iconClassName="h-5 w-5" />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block truncate font-heading text-[15px] font-bold leading-tight">{cat.name}</span>
                    <span className={cn('mt-0.5 block truncate font-mono text-[13px] font-semibold uppercase tracking-[0.1em]', isActive ? 'text-white/60' : 'text-navy/55')}>
                      {ti(locale, 'pub.courses_count', { n: String(cat.courseCount) })}
                      {range ? ` · ${range}` : ''}
                    </span>
                  </span>
                  <span className={cn('relative h-6 w-10 shrink-0', isActive ? 'opacity-90' : 'opacity-45')}>
                    <Sparkline seed={cat.slug} stroke={isActive ? '#FBBF24' : acc.hex} className="h-full w-full" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* ===== selectors — mobile chips ===== */}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden" role="tablist" aria-label={t(locale, 'pub.cats_title')}>
            {categories.map((cat, i) => {
              const isActive = cat.slug === active.slug;
              const acc = accentOf(cat, i);
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => select(cat.slug)}
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-[13px] font-semibold transition-colors',
                    isActive ? 'border-navy bg-navy text-white' : 'border-navy/15 bg-white text-navy',
                  )}
                >
                  <span className={cn('h-6 w-6 overflow-hidden rounded-full', isActive ? 'ring-1 ring-white/30' : 'ring-1 ring-navy/10')}>
                    <CourseCover slug={cat.slug} icon={cat.icon} imageUrl={cat.imageUrl} alt="" className="h-full w-full" iconClassName="h-3.5 w-3.5" />
                  </span>
                  {cat.name}
                  <span className={cn('font-mono text-[13px]', isActive ? 'text-white/60' : acc.text)}>{cat.courseCount}</span>
                </button>
              );
            })}
          </div>

          {/* ===== showcase panel ===== */}
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_50px_-20px_rgba(0,27,82,0.25)]">
            <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${accent.hex}, transparent 70%)` }} aria-hidden />
            <div className="px-3.5 pb-1 pt-2.5 sm:px-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', accent.dot)} aria-hidden />
                  <h3 className="truncate font-heading text-xl font-extrabold tracking-tight sm:text-2xl">{active.name}</h3>
                </div>
                <p className="mt-0.5 line-clamp-2 max-w-xl text-[13px] leading-snug text-slate-600">
                  {active.description ?? ti(locale, 'pub.courses_count', { n: String(active.courseCount) })}
                </p>
              </div>
              {/* level filter */}
              <div className="mt-2.5 flex max-w-full flex-nowrap gap-1.5 overflow-x-auto" role="tablist" aria-label={t(locale, 'pub.filters')}>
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
            </div>

            {/* courses */}
            <div className="px-3.5 pb-3 pt-2 sm:px-4 sm:pb-3.5">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">{t(locale, 'pub.no_results')}</p>
              ) : filtered.length === 1 ? (
                /* one course → wide feature card */
                <motion.article
                  key={`${active.slug}-${levelFilter}-f`}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="grid overflow-hidden rounded-lg border border-slate-200 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
                >
                  <Link href={`/courses/${filtered[0].slug}`} className="group relative block overflow-hidden" aria-label={filtered[0].title}>
                    <CourseCover
                      slug={filtered[0].slug}
                      icon={filtered[0].category.icon}
                      imageUrl={filtered[0].imageUrl}
                      alt={filtered[0].title}
                      className="aspect-[16/9] h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
                      iconClassName="h-12 w-12"
                    />
                  </Link>
                  <div className="flex flex-col justify-center gap-1.5 p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn('rounded-full px-2.5 py-1 text-[13px] font-bold', accent.soft, accent.text)}>
                        {t(locale, `pub.level_${filtered[0].level}`)}
                      </span>
                      <span className="font-heading text-lg font-extrabold text-navy">{formatPrice(filtered[0].priceCents, locale)}</span>
                    </div>
                    <h4 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-navy">{filtered[0].title}</h4>
                    {filtered[0].summary && (
                      <p className="line-clamp-3 text-[13px] leading-relaxed text-slate-600">{filtered[0].summary}</p>
                    )}
                    <CourseActions course={filtered[0]} locale={locale} />
                  </div>
                </motion.article>
              ) : (
                /* several → scrollable card row */
                <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
                  {filtered.map((c, i) => (
                    <motion.article
                      key={c.id}
                      initial={reduce ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.07, ease: EASE }}
                      className="flex w-[236px] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-slate-200 bg-white sm:w-[248px]"
                    >
                      <Link href={`/courses/${c.slug}`} className="group relative block overflow-hidden" aria-label={c.title}>
                        <CourseCover
                          slug={c.slug}
                          icon={c.category.icon}
                          imageUrl={c.imageUrl}
                          alt={c.title}
                          className="aspect-video w-full transition-transform duration-500 group-hover:scale-[1.04]"
                          iconClassName="h-10 w-10"
                        />
                        <span className={cn('absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[13px] font-bold', accent.soft, accent.text)}>
                          {t(locale, `pub.level_${c.level}`)}
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col p-3">
                        <h4 className="line-clamp-2 font-heading text-[15px] font-bold leading-snug text-navy">{c.title}</h4>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
                          <span className="truncate text-[13px] font-semibold text-slate-500">{c.teacher.name}</span>
                          <span className="shrink-0 font-heading text-sm font-bold text-navy">{formatPrice(c.priceCents, locale)}</span>
                        </div>
                        <CourseActions course={c} locale={locale} />
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}

              <div className="mt-2 flex justify-end">
                <Link
                  href={`/courses?category=${active.slug}`}
                  className="group inline-flex items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-blue"
                >
                  {t(locale, 'pub.explore_category')}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
