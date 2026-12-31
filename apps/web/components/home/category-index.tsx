'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CaretDown } from '@phosphor-icons/react';
import { useState } from 'react';
import { t, ti, type Locale } from '@/lib/i18n';
import type { Category, CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

const MAX_ROWS = 6;

/**
 * Market-watchlist category index: five huge typographic rows.
 * Hover (fine pointers) or tap expands a row to reveal its courses.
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
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <section className="relative border-t border-white/10 bg-navy px-4 py-16 text-white sm:px-6 sm:py-24">
      <div className="mx-auto max-w-[1600px]">
        {/* index header — watchlist style */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-14">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
              <span className="h-px w-8 bg-gold/70" aria-hidden />
              {t(locale, 'pub.index_kicker')}
            </p>
            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t(locale, 'pub.cats_title')}
            </h2>
          </div>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 md:block">
            {t(locale, 'pub.index_hint')}
          </p>
        </div>

        {/* column headers */}
        <div className="hidden grid-cols-[4rem_minmax(0,1fr)_9rem_3rem] gap-4 border-b border-white/10 pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35 md:grid">
          <span>#</span>
          <span>{t(locale, 'pub.index_kicker')}</span>
          <span className="text-right">{t(locale, 'pub.stats_courses')}</span>
          <span />
        </div>

        <div>
          {categories.map((cat, i) => {
            const courses = coursesByCategory[cat.slug] ?? [];
            const open = openSlug === cat.slug;
            return (
              <div key={cat.id} className="border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenSlug(open ? null : cat.slug)}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) setOpenSlug(cat.slug);
                  }}
                  className="group grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-6 text-left transition-colors md:grid-cols-[4rem_minmax(0,1fr)_9rem_3rem] md:gap-4 md:py-8"
                  aria-expanded={open}
                >
                  <span className="font-mono text-xs font-bold text-white/35 transition-colors group-hover:text-gold md:text-sm">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block truncate font-heading text-[clamp(1.7rem,4.6vw,3.9rem)] font-extrabold leading-[1.02] tracking-tight transition-colors duration-300',
                        open ? 'text-gold' : 'text-white group-hover:text-gold',
                      )}
                    >
                      {cat.name}
                    </span>
                    {cat.description && (
                      <span className="mt-1.5 hidden max-w-xl truncate text-sm text-white/45 lg:block">
                        {cat.description}
                      </span>
                    )}
                  </span>
                  <span className="hidden font-mono text-sm font-semibold tabular-nums text-white/50 md:block">
                    {String(cat.courseCount).padStart(2, '0')}
                  </span>
                  <span className="flex items-center justify-end gap-2">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-white/50 md:hidden">
                      {String(cat.courseCount).padStart(2, '0')}
                    </span>
                    <CaretDown
                      className={cn('h-5 w-5 text-white/50 transition-transform duration-300', open && 'rotate-180 text-gold')}
                      weight="bold"
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 pl-[3.5rem] pr-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:pl-[8rem]">
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
                            {t(locale, 'pub.stats_courses')}
                          </p>
                          {courses.length === 0 ? (
                            <p className="mt-3 text-sm text-white/50">{t(locale, 'pub.no_results')}</p>
                          ) : (
                            <ul className="mt-3 divide-y divide-white/10">
                              {courses.slice(0, MAX_ROWS).map((c, j) => (
                                <li key={c.id}>
                                  <Link
                                    href={`/courses/${c.slug}`}
                                    className="group/item flex items-baseline gap-3 py-2.5"
                                  >
                                    <span className="font-mono text-[10px] font-bold text-white/30">
                                      {String(j + 1).padStart(2, '0')}
                                    </span>
                                    <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-white/85 transition-colors group-hover/item:text-gold">
                                      {c.title}
                                    </span>
                                    <span className="hidden shrink-0 rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white/60 sm:inline">
                                      {t(locale, `pub.level_${c.level}`)}
                                    </span>
                                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-gold">
                                      {formatPrice(c.priceCents, locale)}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <div className="flex flex-col justify-between gap-4">
                          {cat.description && (
                            <p className="max-w-md text-sm leading-relaxed text-white/55 lg:hidden">{cat.description}</p>
                          )}
                          <div className="flex items-center gap-4">
                            <Link
                              href={`/courses?category=${cat.slug}`}
                              className="group inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gold"
                            >
                              {ti(locale, 'pub.view_all_in', { name: cat.name })}
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
