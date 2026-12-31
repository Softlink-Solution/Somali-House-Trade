'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, GraduationCap } from '@phosphor-icons/react';
import { t, tc, ti, type Locale } from '@/lib/i18n';
import type { CourseCardData, CurriculumLesson } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { PreviewModal } from '@/components/public/preview-modal';
import { cn } from '@/lib/utils';

export interface TeacherCourseEntry {
  course: CourseCardData;
  lessonCount: number;
  durationSec: number;
  previewLessons: CurriculumLesson[];
}

export interface CourseEnrollment {
  pct: number;
  status: string;
}

const LEVEL_TONE: Record<string, string> = {
  BEGINNER: 'bg-tint-green text-green-text',
  INTERMEDIATE: 'bg-tint-blue text-blue',
  ADVANCED: 'bg-tint-gold text-gold-text',
};

export function fmtDuration(sec: number): string | null {
  if (!sec || sec <= 0) return null;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** 16:9 cover, fully contained (no crop), no badges over the artwork. */
function Cover({ course, locale, className }: { course: CourseCardData; locale: Locale; className?: string }) {
  return (
    <div className={cn('overflow-hidden bg-navy', className)}>
      {course.imageUrl ? (
        <Image
          src={course.imageUrl}
          alt={ti(locale, 'img.alt_course', { name: course.title })}
          fill
          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
          className="object-contain transition-transform duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <GraduationCap className="h-10 w-10 text-white/40" weight="duotone" />
        </div>
      )}
    </div>
  );
}

export function TeacherCourseCard({
  entry,
  locale,
  enrollment,
  featured = false,
  index = 0,
  reduceMotion = false,
}: {
  entry: TeacherCourseEntry;
  locale: Locale;
  enrollment?: CourseEnrollment | null;
  featured?: boolean;
  index?: number;
  reduceMotion?: boolean;
}) {
  const { course } = entry;
  const duration = fmtDuration(entry.durationSec);
  const enrolled = enrollment != null;

  const meta = [
    entry.lessonCount > 0 ? tc(locale, 'pub.lessons', entry.lessonCount) : null,
    duration,
  ].filter(Boolean).join(' · ');

  const cta = enrolled ? (
    <Link
      href={`/learn/${course.slug}`}
      className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-green-600 text-[13px] font-bold text-white transition-colors hover:bg-green-600/90"
    >
      {t(locale, 'learn.continue')}
      <ArrowRight className="h-3.5 w-3.5" weight="bold" />
    </Link>
  ) : (
    <Link
      href={`/courses/${course.slug}`}
      className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-blue text-[13px] font-bold text-white shadow-[0_4px_14px_rgba(1,120,215,0.35)] transition-colors hover:bg-blue/90"
    >
      {t(locale, 'pub.start_course')}
    </Link>
  );

  const actions = (
    <div className="mt-4 flex items-stretch gap-2">
      {entry.previewLessons.length > 0 && (
        <div className="w-[5.25rem] shrink-0">
          <PreviewModal
            lessons={entry.previewLessons}
            locale={locale}
            triggerLabel={t(locale, 'pub.preview')}
            triggerClassName="h-10 px-2 text-xs"
          />
        </div>
      )}
      {cta}
    </div>
  );

  const body = (
    <>
      {featured && (
        <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
          {t(locale, 'pub.start_here')}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
        <span className="rounded-full bg-tint-blue px-2 py-0.5 text-blue">{course.category.name}</span>
        <span className={cn('rounded-full px-2 py-0.5', LEVEL_TONE[course.level] ?? 'bg-shell text-muted')}>
          {t(locale, `pub.level_${course.level}`)}
        </span>
        <span className="rounded-full bg-shell px-2 py-0.5 uppercase tracking-wide text-muted">{course.language}</span>
      </div>
      <h3 className="mt-2 font-heading text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-blue">
        {course.title}
      </h3>
      {course.summary && (
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{course.summary}</p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2 text-[12px] font-semibold text-muted">
        <span className="min-w-0 truncate">{meta}</span>
        <span className="shrink-0 font-heading text-[15px] font-bold text-navy">
          {formatPrice(course.priceCents, locale)}
        </span>
      </div>
      {enrolled && enrollment && (
        <div className="mt-2.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-shell">
            <div
              className="h-full rounded-full bg-green-600 transition-all"
              style={{ width: `${Math.min(100, Math.max(0, enrollment.pct))}%` }}
            />
          </div>
        </div>
      )}
      {actions}
    </>
  );

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.45), ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu',
        featured && 'sm:col-span-2 2xl:col-span-3',
      )}
    >
      {featured ? (
        <div className="flex flex-col sm:flex-row">
          <Cover course={course} locale={locale} className="relative aspect-video bg-navy sm:w-[34%] sm:min-w-[240px] sm:aspect-auto sm:self-stretch" />
          <div className="flex min-w-0 flex-1 flex-col p-5">{body}</div>
        </div>
      ) : (
        <>
          <Link href={`/courses/${course.slug}`} className="relative block aspect-video" aria-label={course.title}>
            <Cover course={course} locale={locale} className="absolute inset-0" />
          </Link>
          <div className="flex flex-1 flex-col p-4">{body}</div>
        </>
      )}
    </motion.article>
  );
}
