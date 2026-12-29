'use client';

import { TEACHER_MESSAGES } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { cn } from '@/lib/utils';

/** Recent student messages preview (teacher role). */
export function MessagesCard({ title }: { title: string }) {
  const locale = readLocale();
  if (!TEACHER_MESSAGES.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <ul className="flex flex-1 flex-col gap-1 overflow-hidden">
        {TEACHER_MESSAGES.map((m) => (
          <li key={m.id} className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-[#F7F8FA]">
            <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', m.unread ? 'bg-blue' : 'bg-border')} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{m.name}</p>
              <p className="truncate text-xs text-muted">{tr(m.previewKey, locale)}</p>
            </div>
            <span className="shrink-0 text-xs text-muted">{tr(m.timeKey, locale)}</span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
