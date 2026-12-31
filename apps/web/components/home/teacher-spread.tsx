'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from '@phosphor-icons/react';
import { t, tc, type Locale } from '@/lib/i18n';
import type { CourseCardData, Teacher, TeacherDetail } from '@/lib/catalog-api';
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

function TeacherPhoto({ teacher }: { teacher: Teacher }) {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-brand/60 bg-navy-deep transition-transform duration-500 group-hover:scale-105 sm:h-32 sm:w-32">
      {teacher.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={teacher.avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="font-heading text-5xl font-extrabold text-brand-bright">{teacher.name.charAt(0)}</span>
      )}
    </div>
  );
}

function TeacherCard({
  locale,
  teacher,
  detail,
  courseMeta,
  index,
  reduce,
}: {
  locale: Locale;
  teacher: Teacher;
  detail: TeacherDetail | null;
  courseMeta: Meta;
  index: number;
  reduce: boolean | null;
}) {
  const courses: CourseCardData[] = detail?.courseGroups.flatMap((g) => g.courses) ?? [];
  const cats = [...new Map(courses.map((c) => [c.category.slug, c.category.name])).entries()].sort((a, b) =>
    a[1].localeCompare(b[1]),
  );
  const totalLessons = courses.reduce((a, c) => a + (courseMeta[c.slug]?.lessons ?? 0), 0);
  const beginner = courses.find((c) => c.level === 'BEGINNER') ?? null;
  const courseN = teacher.courseCount || courses.length;
  const chips = cats.slice(0, 2);
  const extra = cats.length - chips.length;

  const stats = [
    tc(locale, 'pub.courses_count', courseN),
    tc(locale, 'pub.categories_count', cats.length),
    totalLessons > 0 ? tc(locale, 'pub.lessons', totalLessons) : null,
  ].filter(Boolean).join(' · ');

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: reduce ? 0 : index * 0.07, ease: EASE }}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lift transition-all duration-300 hover:-translate-y-1 hover:shadow-panel sm:w-[calc(50%-8px)] md:w-[min(320px,calc(50%-8px))] lg:w-[300px] xl:w-[292px]"
    >
      {/* 4:3 navy photo panel with chart pattern */}
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-deep">
        <ChartPattern />
        <div className="absolute inset-0 flex items-center justify-center">
          <TeacherPhoto teacher={teacher} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="font-heading text-lg font-extrabold tracking-tight text-ink-dark">{teacher.name}</h3>
        {cats.length > 0 && (
          <p className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-slate-600">
            {cats.slice(0, 3).map(([, name]) => name).join(' · ')}
          </p>
        )}
        {teacher.bio && (
          <div className="mt-1.5">
            <p className="line-clamp-3 text-[13px] leading-snug text-slate-600">{teacher.bio}</p>
          </div>
        )}

        {/* compact stats row + read more — real counts only */}
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p className="min-w-0 truncate text-[13px] font-medium text-slate-500">{stats}</p>
          {teacher.bio && (
            <Link
              href={`/teachers/${teacher.id}`}
              className="shrink-0 font-mono text-[13px] font-bold uppercase tracking-[0.1em] text-brand transition-colors hover:text-brand-press"
            >
              {t(locale, 'pub.read_more')}
            </Link>
          )}
        </div>

        {/* category chips — open the profile filtered to that category */}
        {cats.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {chips.map(([slug, name]) => (
              <Link
                key={slug}
                href={`/teachers/${teacher.id}?category=${slug}`}
                className="rounded-full border border-line px-2.5 py-0.5 text-[13px] font-semibold text-muted transition-colors hover:border-navy-deep/50 hover:text-navy-deep"
              >
                {name}
              </Link>
            ))}
            {extra > 0 && (
              <Link
                href={`/teachers/${teacher.id}`}
                className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[13px] font-bold text-muted transition-colors hover:border-navy-deep/50 hover:text-navy-deep"
              >
                +{extra}
              </Link>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-col gap-1.5 pt-3.5">
          <Link
            href={`/teachers/${teacher.id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-navy-deep px-4 py-2 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#0a2560]"
          >
            {t(locale, 'pub.view_profile')}
            <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
          </Link>
          {beginner && (
            <Link
              href={`/learn/${beginner.slug}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-press px-4 py-2 font-mono text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-brand-press-hover"
            >
              <Play className="h-3.5 w-3.5" weight="fill" />
              {t(locale, 'pub.start_beginner')}
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Meet your teachers — portrait teacher cards only. Data comes from the
 * public catalogue API (active profiles with ≥1 published course).
 * Responsive: 1 col mobile, 2 tablet, 3 laptop, 4 wide (≥1280px);
 * fewer teachers keep the same card width and centre.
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

  return (
    <section className="bg-mist px-4 py-14 text-ink-dark sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1560px]">
        <div className="mb-8 text-center">
          <p className="flex items-center justify-center gap-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-brand">
            <span className="flex items-center gap-1.5">
              <span className="h-px w-7 bg-brand" aria-hidden />
              <ArrowLeft className="h-3 w-3" weight="bold" aria-hidden />
            </span>
            {t(locale, 'pub.teachers_eyebrow')}
            <span className="flex items-center gap-1.5">
              <ArrowRight className="h-3 w-3" weight="bold" aria-hidden />
              <span className="h-px w-7 bg-brand" aria-hidden />
            </span>
          </p>
          <h2 className="mt-4 font-heading text-[clamp(1.7rem,min(3.2vw,5.4vh),2.4rem)] font-extrabold tracking-tight">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted">{t(locale, 'pub.home_teachers_sub')}</p>
        </div>

        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-center gap-4">
          {shown.map((teacher, i) => (
            <TeacherCard
              key={teacher.id}
              locale={locale}
              teacher={teacher}
              detail={details.find((d) => d.id === teacher.id) ?? null}
              courseMeta={courseMeta}
              index={i}
              reduce={reduce}
            />
          ))}
        </div>

        {teachers.length > 6 && (
          <div className="mt-6 text-center">
            <Link
              href="/teachers"
              className="group inline-flex items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-ink-dark"
            >
              {t(locale, 'pub.view_all_teachers')}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" weight="bold" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
