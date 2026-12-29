'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';
import { CONTINUE_LEARNING } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';

/** Continue-learning course cards with progress bars (student role). */
export function ContinueCards({ title }: { title: string }) {
  const locale = readLocale();
  if (!CONTINUE_LEARNING.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <div className="grid flex-1 grid-cols-1 gap-2 min-[768px]:grid-cols-3">
        {CONTINUE_LEARNING.map((c) => (
          <div key={c.id} className="flex flex-col rounded-[10px] border border-border bg-shell/40 p-3">
            <p className="truncate text-sm font-semibold text-ink">{tr(c.courseKey, locale)}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{tr(c.lessonKey, locale)}</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-shell">
              <div className="h-full rounded-full bg-blue" style={{ width: `${c.progress}%` }} />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
              <span className="num">{c.progress}%</span>
              <Link href="/learn#catalog" className="inline-flex items-center gap-1 font-medium text-blue hover:underline">
                <Play className="h-3 w-3" />
                {tr('learn.continue', locale)}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}
