'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, CaretDown } from '@phosphor-icons/react';
import { t, tc, type Locale } from '@/lib/i18n';
import type { CourseCardData, Teacher, TeacherDetail } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { cn } from '@/lib/utils';
import { Reveal } from './motion';

/**
 * Teacher — full-bleed editorial spread. Huge name, three-line bio with
 * "Read more", courses as a numbered list. Extra teachers render as rows.
 */
export function TeacherSpread({
  locale,
  teachers,
  featured,
}: {
  locale: Locale;
  teachers: Teacher[];
  featured: TeacherDetail | null;
}) {
  if (!teachers.length) return null;
  const [first, ...rest] = teachers;
  const detail = featured?.id === first.id ? featured : null;
  const courses: CourseCardData[] = detail?.courseGroups.flatMap((g) => g.courses) ?? [];

  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-navy px-4 py-10 text-white sm:px-6 sm:py-12">
      {/* ambient glows */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 70% at 80% 10%, rgba(1,120,215,0.18), transparent 60%), radial-gradient(40% 55% at 5% 95%, rgba(220,142,6,0.1), transparent 60%)',
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-[1280px]">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold/80">
            <span className="h-px w-8 bg-gold/70" aria-hidden />
            {t(locale, 'pub.spot_title')}
          </p>
        </Reveal>

        {/* huge name */}
        <Reveal delay={0.05}>
          <h2 className="mt-4 font-heading text-[clamp(2.2rem,min(7vw,9vh),5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
            {first.name}
          </h2>
        </Reveal>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          {/* bio column */}
          <Reveal delay={0.1}>
            <div>
              {first.headline && (
                <p className="font-heading text-lg font-bold text-gold sm:text-xl">{first.headline}</p>
              )}
              {first.bio && <Bio locale={locale} bio={first.bio} />}
              <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-white/10 pt-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  {tc(locale, 'pub.courses_count', first.courseCount)}
                </span>
                <Link
                  href={`/teachers/${first.id}`}
                  className="group inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gold"
                >
                  {t(locale, 'pub.spot_cta')}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* numbered course list */}
          <div>
            {courses.length > 0 ? (
              <ol className="divide-y divide-white/10 border-y border-white/10">
                {courses.map((c, i) => (
                  <li key={c.id}>
                    <Link
                      href={`/courses/${c.slug}`}
                      className="group flex items-baseline gap-3 py-2.5 transition-colors hover:bg-white/[0.03]"
                    >
                      <span className="w-8 shrink-0 font-mono text-xs font-bold text-white/35 transition-colors group-hover:text-gold">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-heading text-sm font-bold leading-snug text-white/90 transition-colors group-hover:text-gold sm:text-base">
                          {c.title}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
                          {c.category.name} · {t(locale, `pub.level_${c.level}`)}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-gold">
                        {formatPrice(c.priceCents, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="border-y border-white/10 py-10 text-sm text-white/55">{t(locale, 'pub.spot_sub')}</p>
            )}

            {/* additional teachers */}
            {rest.length > 0 && (
              <div className="mt-10">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
                  {t(locale, 'pub.spot_more')}
                </p>
                <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                  {rest.map((teacher) => (
                    <li key={teacher.id}>
                      <Link
                        href={`/teachers/${teacher.id}`}
                        className="group flex items-center justify-between gap-4 py-4"
                      >
                        <span className="font-heading text-lg font-bold text-white/85 transition-colors group-hover:text-gold">
                          {teacher.name}
                        </span>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
                          {tc(locale, 'pub.courses_count', teacher.courseCount)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Bio clamped to three lines with a "Read more" expander. */
function Bio({ locale, bio }: { locale: Locale; bio: string }) {
  const [open, setOpen] = useState(false);
  const long = bio.length > 220;

  return (
    <div className="mt-4">
      <p className={cn('text-[15px] leading-relaxed text-white/70', !open && long && 'line-clamp-3')}>
        {bio}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gold"
          aria-expanded={open}
        >
          {open ? t(locale, 'pub.read_less') : t(locale, 'pub.read_more')}
          <CaretDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} weight="bold" />
        </button>
      )}
    </div>
  );
}
