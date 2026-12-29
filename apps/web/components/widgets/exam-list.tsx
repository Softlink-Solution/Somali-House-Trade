'use client';

import { CalendarClock } from 'lucide-react';
import { UPCOMING_EXAMS } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { ti } from '@sth/shared';
import { WidgetCard, WidgetEmpty } from './widget-card';

/** Upcoming exams list (student role). */
export function ExamList({ title }: { title: string }) {
  const locale = readLocale();
  if (!UPCOMING_EXAMS.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (
    <WidgetCard title={title}>
      <ul className="flex-1 space-y-1 overflow-hidden">
        {UPCOMING_EXAMS.map((e) => {
          const days = Math.max(0, Math.round((Date.parse(e.date) - today.getTime()) / 86400000));
          return (
            <li key={e.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-[#F7F8FA]">
              <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-tint-gold text-gold-text">
                <CalendarClock className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{tr(e.courseKey, locale)}</p>
                <p className="num text-xs text-muted">
                  {e.date} · {e.durationMin} {tr('ex.minutes', locale)}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-shell px-2.5 py-1 text-xs font-medium text-muted">
                {ti(locale, 'ex.in_days', { n: String(days) })}
              </span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
