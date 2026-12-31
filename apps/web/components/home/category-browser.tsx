'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Books } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import type { Category } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const MAX_CARDS = 3;

function LevelBadge({ level, locale }: { level: CourseCardData['level']; locale: Locale }) {
  return (
    <span className="absolute left-3 top-3 rounded-full bg-brand-press px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white">
      {t(locale, `pub.level_${level}`)}
    </span>
  );
}

function CourseCard({ course, locale, index, reduce }: { course: CourseCardData; locale: Locale; index: number; reduce: boolean | null }) {
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: reduce ? 0 : index * 0.08, ease: EASE }}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-line-dark bg-[#0B1122] shadow-panel"
    >
      <Link href={`/courses/${course.slug}`} className="relative block aspect-video overflow-hidden bg-navy-deep">
        {course.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.imageUrl}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-mute-dark">
            <Books className="h-8 w-8" weight="duotone" />
          </span>
        )}
        <LevelBadge level={course.level} locale={locale} />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-[15px] font-bold leading-snug text-white">{course.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-mute-dark">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="font-heading text-sm font-extrabold tabular-nums text-white">
            {formatPrice(course.priceCents, locale)}
          </span>
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-press px-4 text-[13px] font-bold text-white transition-colors hover:bg-brand-press-hover"
          >
            {t(locale, 'pub.start_course')}
            <ArrowRight className="h-3.5 w-3.5" weight="bold" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Browse by category — dark band. Left: filter sidebar (real categories
 * with course counts + real levels). Right: up to three course cards.
 * Selection syncs to ?cat= / ?level= without a reload.
 */
export function CategoryBrowser({
  locale,
  categories,
  courses,
}: {
  locale: Locale;
  categories: Category[];
  courses: CourseCardData[];
}) {
  const reduce = useReducedMotion();
  const [cat, setCat] = useState('all');
  const [level, setLevel] = useState<string>('ALL');

  const shown = useMemo(() => {
    const list = courses.filter(
      (c) => (cat === 'all' || c.category.slug === cat) && (level === 'ALL' || c.level === level),
    );
    return list.slice(0, MAX_CARDS);
  }, [courses, cat, level]);

  function pick(nextCat: string, nextLevel?: string) {
    setCat(nextCat);
    if (nextLevel !== undefined) setLevel(nextLevel);
    const p = new URLSearchParams(window.location.search);
    if (nextCat === 'all') p.delete('cat'); else p.set('cat', nextCat);
    if (nextLevel === undefined) {
      if (level === 'ALL') p.delete('level'); else p.set('level', level);
    } else if (nextLevel === 'ALL') p.delete('level'); else p.set('level', nextLevel);
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }

  const row = (active: boolean) =>
    cn(
      'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
      active ? 'bg-brand-press font-bold text-white' : 'text-mute-dark hover:bg-white/5 hover:text-white',
    );

  return (
    <section className="bg-coal px-5 py-14 text-white sm:px-8 lg:py-16">
      <div className="mx-auto max-w-[1240px]">
        {/* header row */}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand-bright">
              <span className="h-px w-7 bg-brand" aria-hidden />
              {t(locale, 'pub.courses_eyebrow')}
              <ArrowRight className="h-3 w-3 text-brand" weight="bold" aria-hidden />
            </p>
            <h2 className="mt-3 font-heading text-[clamp(1.7rem,min(3.2vw,5vh),2.4rem)] font-extrabold tracking-tight">
              {t(locale, 'pub.browse_cat_title')}
            </h2>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-mute-dark">{t(locale, 'pub.browse_cat_sub')}</p>
          </div>
          <Link
            href="/courses"
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-bold text-white transition-colors hover:border-brand-bright/60 hover:text-brand-bright"
          >
            {t(locale, 'pub.view_all_courses')}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7">
          {/* sidebar */}
          <aside aria-label={t(locale, 'pub.browse_cat_title')}>
            <div className="rounded-2xl border border-line-dark bg-white/[0.03] p-3">
              <p className="px-3 pb-2 pt-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-mute-dark/70">
                {t(locale, 'pub.filter_categories')}
              </p>
              <div className="space-y-1">
                <button type="button" aria-pressed={cat === 'all'} onClick={() => pick('all')} className={row(cat === 'all')}>
                  <span>{t(locale, 'pub.all_courses')}</span>
                  {cat === 'all' && <ArrowRight className="h-4 w-4" weight="bold" />}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    aria-pressed={cat === c.slug}
                    onClick={() => pick(c.slug)}
                    className={row(cat === c.slug)}
                  >
                    <span className="truncate">{c.name}</span>
                    <span className={cn('font-mono text-[11px]', cat === c.slug ? 'text-white/80' : 'text-mute-dark/60')}>
                      {c.courseCount}
                    </span>
                  </button>
                ))}
              </div>

              <p className="px-3 pb-2 pt-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-mute-dark/70">
                {t(locale, 'pub.filter_levels')}
              </p>
              <div className="space-y-1">
                <button type="button" aria-pressed={level === 'ALL'} onClick={() => pick(cat, 'ALL')} className={row(level === 'ALL')}>
                  <span>{t(locale, 'pub.level_all_short')}</span>
                </button>
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={level === l}
                    onClick={() => pick(cat, l)}
                    className={row(level === l)}
                  >
                    <span>{t(locale, `pub.level_${l}`)}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* cards */}
          <div>
            {shown.length === 0 ? (
              <div className="flex h-full min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-line-dark text-sm text-mute-dark">
                {t(locale, 'pub.no_results')}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 xl:grid-cols-3">
                {shown.map((c, i) => (
                  <CourseCard key={c.id} course={c} locale={locale} index={i} reduce={reduce} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
