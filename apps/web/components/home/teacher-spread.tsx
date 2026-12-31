'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CaretDown, Play } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import type { CourseCardData, Teacher, TeacherDetail } from '@/lib/catalog-api';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

type Meta = Record<string, { lessons: number; minutes: number }>;

/** Faint candlestick chart pattern for the navy photo panel. */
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

function TeacherPhoto({ teacher, size }: { teacher: Teacher; size: 'lg' | 'md' }) {
  const dim = size === 'lg' ? 'h-28 w-28 text-4xl' : 'h-20 w-20 text-2xl';
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden rounded-full border-2 border-[#DC8E06]/60 bg-[#0B1B33] transition-transform duration-500 group-hover:scale-105', dim)}>
      {teacher.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={teacher.avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="font-heading font-extrabold text-[#DC8E06]">{teacher.name.charAt(0)}</span>
      )}
    </div>
  );
}

function TeacherCardBody({
  locale,
  teacher,
  detail,
  courseMeta,
  wide,
}: {
  locale: Locale;
  teacher: Teacher;
  detail: TeacherDetail | null;
  courseMeta: Meta;
  wide?: boolean;
}) {
  const [bioOpen, setBioOpen] = useState(false);
  const courses: CourseCardData[] = detail?.courseGroups.flatMap((g) => g.courses) ?? [];
  const cats = [...new Map(courses.map((c) => [c.category.slug, c.category.name])).entries()];
  const totalLessons = courses.reduce((a, c) => a + (courseMeta[c.slug]?.lessons ?? 0), 0);
  const beginner = courses.find((c) => c.level === 'BEGINNER') ?? null;
  const courseN = teacher.courseCount || courses.length;
  const bioLong = (teacher.bio?.length ?? 0) > 220;
  const chips = cats.slice(0, 4);
  const extra = cats.length - chips.length;

  return (
    <div className="flex min-w-0 flex-1 flex-col p-5">
      <h3 className={cn('font-heading font-extrabold tracking-tight text-[#001B52]', wide ? 'text-2xl' : 'text-xl')}>
        {teacher.name}
      </h3>
      {cats.length > 0 && (
        <p className="mt-1 truncate text-[13px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {cats.map(([, name]) => name).join(' · ')}
        </p>
      )}
      {teacher.bio && (
        <div className="mt-2.5">
          <p className={cn('text-[13px] leading-relaxed text-slate-600', !bioOpen && bioLong && 'line-clamp-3')}>
            {teacher.bio}
          </p>
          {bioLong && (
            <button
              type="button"
              onClick={() => setBioOpen((v) => !v)}
              className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[#8A5A00]"
              aria-expanded={bioOpen}
            >
              {bioOpen ? t(locale, 'pub.read_less') : t(locale, 'pub.read_more')}
              <CaretDown className={cn('h-3.5 w-3.5 transition-transform', bioOpen && 'rotate-180')} weight="bold" />
            </button>
          )}
        </div>
      )}

      {/* stat tiles — real counts only */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-slate-50 px-2 py-2.5 text-center">
          <p className="font-heading text-lg font-extrabold tabular-nums text-[#001B52]">{courseN}</p>
          <p className="mt-0.5 text-[13px] font-medium text-slate-500">{t(locale, 'pub.t_stat_courses')}</p>
        </div>
        <div className="rounded-lg bg-slate-50 px-2 py-2.5 text-center">
          <p className="font-heading text-lg font-extrabold tabular-nums text-[#001B52]">{cats.length}</p>
          <p className="mt-0.5 text-[13px] font-medium text-slate-500">{t(locale, 'pub.t_stat_categories')}</p>
        </div>
        <div className="rounded-lg bg-slate-50 px-2 py-2.5 text-center">
          <p className="font-heading text-lg font-extrabold tabular-nums text-[#001B52]">{totalLessons || '—'}</p>
          <p className="mt-0.5 text-[13px] font-medium text-slate-500">{t(locale, 'pub.t_stat_lessons')}</p>
        </div>
      </div>

      {/* category chips — open the profile filtered to that category */}
      {cats.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          {chips.map(([slug, name]) => (
            <Link
              key={slug}
              href={`/teachers/${teacher.id}?category=${slug}`}
              className="rounded-full border border-slate-200 px-3 py-1 text-[13px] font-semibold text-slate-600 transition-colors hover:border-navy/50 hover:text-[#001B52]"
            >
              {name}
            </Link>
          ))}
          {extra > 0 && (
            <Link
              href={`/teachers/${teacher.id}`}
              className="rounded-full border border-slate-200 px-3 py-1 font-mono text-[13px] font-bold text-slate-500 transition-colors hover:border-navy/50 hover:text-[#001B52]"
            >
              +{extra}
            </Link>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link
          href={`/teachers/${teacher.id}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#001B52] px-4 py-2 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#01337a]"
        >
          {t(locale, 'pub.view_profile')}
          <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
        </Link>
        {beginner && (
          <Link
            href={`/learn/${beginner.slug}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#DC8E06] px-4 py-2 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-navy transition-colors hover:bg-[#b87705]"
          >
            <Play className="h-3.5 w-3.5" weight="fill" />
            {t(locale, 'pub.start_beginner')}
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Meet your teachers — teacher cards only. Data comes from the public
 * catalogue API (active profiles with ≥1 published course). 1 teacher →
 * one wide card (≤1100px); 2 → side by side; 3+ → 3-col grid (max 6)
 * with "View all teachers".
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
  courseMeta: Meta;
}) {
  const reduce = useReducedMotion();
  if (!teachers.length) return null;

  const shown = teachers.slice(0, 6);
  const heading = teachers.length === 1 ? t(locale, 'pub.meet_teachers_one') : t(locale, 'pub.meet_teachers');

  const card = (teacher: Teacher, i: number, wide = false) => {
    const detail = details.find((d) => d.id === teacher.id) ?? null;
    return wide ? (
      <motion.article
        key={teacher.id}
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: reduce ? 0 : 0.08, ease: EASE }}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_45px_-20px_rgba(0,27,82,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_55px_-20px_rgba(0,27,82,0.4)] sm:flex-row"
      >
        <div className="relative flex min-h-[190px] items-center justify-center overflow-hidden bg-[#001B52] px-6 py-6 sm:w-[32%] sm:min-h-0">
          <ChartPattern />
          <TeacherPhoto teacher={teacher} size="lg" />
        </div>
        <TeacherCardBody locale={locale} teacher={teacher} detail={detail} courseMeta={courseMeta} wide />
      </motion.article>
    ) : (
      <motion.article
        key={teacher.id}
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.07, ease: EASE }}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_45px_-20px_rgba(0,27,82,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_55px_-20px_rgba(0,27,82,0.4)]"
      >
        <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#001B52]">
          <ChartPattern />
          <TeacherPhoto teacher={teacher} size="md" />
        </div>
        <TeacherCardBody locale={locale} teacher={teacher} detail={detail} courseMeta={courseMeta} />
      </motion.article>
    );
  };

  return (
    <section className="relative border-t border-navy/10 bg-surface px-4 py-8 text-[#001B52] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[1560px]">
        <h2 className="mb-6 text-center font-heading text-[clamp(1.6rem,min(3vw,5vh),2.4rem)] font-extrabold tracking-tight">
          {heading}
        </h2>

        {teachers.length === 1 ? (
          <div className="mx-auto max-w-[1100px]">{card(shown[0], 0, true)}</div>
        ) : teachers.length === 2 ? (
          <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-5 sm:grid-cols-2">{shown.map((x, i) => card(x, i))}</div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((x, i) => card(x, i))}
            </div>
            {teachers.length > 6 && (
              <div className="mt-6 text-center">
                <Link
                  href="/teachers"
                  className="group inline-flex items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-[#001B52]"
                >
                  {t(locale, 'pub.view_all_teachers')}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
