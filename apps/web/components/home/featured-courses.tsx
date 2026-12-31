'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react';
import { t, ti, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCover } from '@/components/public/course-cover';
import { cn } from '@/lib/utils';

const FILTERS = ['all', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

/**
 * Featured courses — one large stage on the left, a compact selectable
 * index on the right. Level tabs filter both. No carousel.
 */
export function FeaturedCourses({ locale, courses }: { locale: Locale; courses: CourseCardData[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === 'all' ? courses : courses.filter((c) => c.level === filter)),
    [courses, filter],
  );
  const selected = filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  return (
    <section className="relative border-t border-white/10 bg-navy px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-[1280px]">
        {/* header row: title + level tabs */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
              <span className="h-px w-8 bg-gold/70" aria-hidden />
              {t(locale, 'pub.courses_title')}
            </p>
            <h2 className="mt-3 font-heading text-[clamp(1.7rem,min(3vw,5.5vh),2.5rem)] font-extrabold leading-[1.05] tracking-tight">
              {t(locale, 'pub.featured_title')}
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t(locale, 'pub.filters')}>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-full border px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors',
                  filter === f
                    ? 'border-gold bg-gold text-navy'
                    : 'border-white/20 text-white/60 hover:border-white/50 hover:text-white',
                )}
              >
                {f === 'all' ? t(locale, 'pub.level_all') : t(locale, `pub.level_${f}`)}
              </button>
            ))}
          </div>
        </div>

        {selected ? (
          <div className={cn('mt-6 grid grid-cols-1 gap-6 lg:gap-8', filtered.length > 1 && 'lg:grid-cols-[1.25fr_1fr]')}>
            {/* large stage */}
            <Link
              href={`/courses/${selected.slug}`}
              className="group relative block overflow-hidden rounded-lg border border-white/12 bg-white/5"
            >
              <CourseCover
                slug={selected.slug}
                icon={selected.category.icon}
                imageUrl={selected.imageUrl}
                alt={ti(locale, 'img.alt_course', { name: selected.title })}
                className="aspect-[16/9] lg:aspect-[2/1]"
                iconClassName="h-16 w-16"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                  <span className="rounded-sm bg-gold px-2 py-1 text-navy">{selected.category.name}</span>
                  <span className="rounded-sm border border-white/25 px-2 py-1 text-white/70">
                    {t(locale, `pub.level_${selected.level}`)}
                  </span>
                  <span className="rounded-sm border border-white/25 px-2 py-1 text-white/70">{selected.language.toUpperCase()}</span>
                </div>
                <h3 className="mt-4 max-w-2xl font-heading text-2xl font-extrabold leading-tight tracking-tight transition-colors group-hover:text-gold sm:text-4xl">
                  {selected.title}
                </h3>
                <p className="mt-3 max-w-xl line-clamp-2 text-sm leading-relaxed text-white/65">{selected.summary}</p>
                <div className="mt-5 flex items-center justify-between gap-4">
                  <span className="font-mono text-lg font-bold tabular-nums text-gold">
                    {formatPrice(selected.priceCents, locale)}
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white/70 transition-colors group-hover:text-gold">
                    {t(locale, 'pub.open_course')}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
                  </span>
                </div>
              </div>
            </Link>

            {/* compact selectable index — hidden when only one course matches */}
            {filtered.length > 1 && (
            <div className="flex flex-col divide-y divide-white/10 border-y border-white/10">
              {filtered.map((c, i) => {
                const active = c.id === selected.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={cn(
                      'group flex items-center gap-3 py-2.5 text-left transition-colors',
                      active ? 'bg-white/[0.04]' : 'hover:bg-white/[0.03]',
                    )}
                    aria-pressed={active}
                  >
                    <span
                      className={cn(
                        'w-8 shrink-0 font-mono text-xs font-bold tabular-nums',
                        active ? 'text-gold' : 'text-white/35',
                      )}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          'block truncate font-heading text-[15px] font-bold leading-snug transition-colors',
                          active ? 'text-gold' : 'text-white/85 group-hover:text-white',
                        )}
                      >
                        {c.title}
                      </span>
                      <span className="mt-1 block truncate font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
                        {c.category.name} · {t(locale, `pub.level_${c.level}`)}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-white/60">
                      {formatPrice(c.priceCents, locale)}
                    </span>
                    <ArrowRight
                      className={cn('h-4 w-4 shrink-0 transition-all', active ? 'text-gold' : 'text-white/25 group-hover:translate-x-0.5 group-hover:text-white/60')}
                      weight="bold"
                    />
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="py-10 text-center text-sm text-white/50">{t(locale, 'pub.no_results')}</p>
              )}
            </div>
            )}
          </div>
        ) : (
          <p className="mt-10 text-sm text-white/50">{t(locale, 'pub.no_results')}</p>
        )}
      </div>
    </section>
  );
}
