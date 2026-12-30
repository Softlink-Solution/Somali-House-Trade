import Link from 'next/link';
import { Users } from 'lucide-react';
import { t, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCover } from './course-cover';
import { cn } from '@/lib/utils';

export function CourseCard({ course, locale }: { course: CourseCardData; locale: Locale }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-shadow hover:shadow-lg"
    >
      <CourseCover slug={course.slug} icon={course.category.icon} className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[11px] font-medium">
          <span className="rounded-full bg-shell px-2 py-0.5 text-blue">{course.category.name}</span>
          <span className="rounded-full bg-shell px-2 py-0.5 text-muted uppercase">{course.language.toUpperCase()}</span>
          {course.isSample && (
            <span className="rounded-full bg-tint-gold px-2 py-0.5 font-semibold text-gold-text">
              {t(locale, 'pub.sample_badge')}
            </span>
          )}
        </div>
        <h3 className="mt-2 font-heading text-[15px] font-semibold leading-snug text-ink group-hover:text-blue">
          {course.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {!course.isSample && (
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <Users className="h-3.5 w-3.5" />
              {course.studentsCount.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')}
            </div>
          )}
          <span className={cn('font-heading text-[15px] font-bold text-navy', course.isSample && 'ml-auto')}>
            {formatPrice(course.priceCents, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}
