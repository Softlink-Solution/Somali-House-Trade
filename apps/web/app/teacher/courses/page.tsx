'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { AppShell } from '@/components/app-shell';
import { getTeacherCourses, type TeacherCourse } from '@/lib/teacher-api';
import { readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const STATUS_TONE: Record<string, string> = {
  PUBLISHED: 'bg-tint-green text-green-text',
  DRAFT: 'bg-tint-gold text-gold-text',
  PENDING_REVIEW: 'bg-tint-blue text-blue',
  ARCHIVED: 'bg-surface text-muted',
};

export default function TeacherCoursesPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const [courses, setCourses] = useState<TeacherCourse[] | null>(null);

  useEffect(() => {
    setLocale(readLocale());
    getTeacherCourses().then(setCourses).catch(() => setCourses([]));
  }, []);

  const lessonCount = (c: TeacherCourse) =>
    c.modules.reduce((s, m) => s + m._count.lessons, 0);

  return (
    <AppShell titleKey="bld.title">
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-ink">{t(locale, 'bld.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t(locale, 'learn.my_courses')}</p>
        </div>

        {courses === null ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">
            {t(locale, 'common.loading')}
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted">
            {t(locale, 'bld.no_courses')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2 min-[1280px]:grid-cols-3">
            {courses.map((c) => (
              <Link
                key={c.id}
                href={`/teacher/courses/${c.id}`}
                className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-blue/40 hover:shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-[15px] font-bold text-ink transition-colors group-hover:text-blue">
                      {c.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <BookOpen className="h-3.5 w-3.5" />
                      {lessonCount(c)} {t(locale, 'bld.lessons_count')}
                    </p>
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold', STATUS_TONE[c.status] ?? 'bg-surface text-muted')}>
                    {c.status}
                  </span>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-blue">
                  {t(locale, 'bld.open')}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
