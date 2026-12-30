import Link from 'next/link';
import { Users } from '@phosphor-icons/react/dist/ssr';
import { ti, t, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCover } from './course-cover';
import { cn } from '@/lib/utils';

const LEVEL_TONE: Record<string, string> = {
  BEGINNER: 'bg-tint-green text-green-text',
  INTERMEDIATE: 'bg-tint-blue text-blue',
  ADVANCED: 'bg-tint-gold text-gold-text',
};

export function CourseCard({ course, locale }: { course: CourseCardData; locale: Locale }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu"
    >
      <div className="relative">
        <CourseCover
          slug={course.slug}
          icon={course.category.icon}
          imageUrl={course.imageUrl}
          alt={ti(locale, 'img.alt_course', { name: course.title })}
          className="aspect-[16/9]"
          iconClassName="h-10 w-10"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur', LEVEL_TONE[course.level] ?? 'bg-shell text-muted')}>
            {t(locale, `pub.level_${course.level}`)}
          </span>
          {course.isSample && (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-navy backdrop-blur">
              {t(locale, 'pub.sample_badge')}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-tint-blue px-2 py-0.5 text-blue">{course.category.name}</span>
          <span className="rounded-full bg-shell px-2 py-0.5 uppercase tracking-wide text-muted">{course.language}</span>
        </div>
        <h3 className="mt-2 font-heading text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-blue">
          {course.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-[11px] font-bold text-white">
              {course.teacher.name.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{course.teacher.name}</p>
              {!course.isSample && course.studentsCount > 0 && (
                <p className="flex items-center gap-1 text-[11px] text-muted">
                  <Users className="h-3 w-3" />
                  {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')}
                </p>
              )}
            </div>
          </div>
          <span className="shrink-0 font-heading text-[15px] font-bold text-navy">
            {formatPrice(course.priceCents, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}
