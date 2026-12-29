'use client';

import { CornerDownLeft } from 'lucide-react';
import { CANNED_REPLIES } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';

/** Canned replies — quick-insert shortcuts for support agents. */
export function CannedReplies({ title }: { title: string }) {
  const locale = readLocale();
  if (!CANNED_REPLIES.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <ul className="flex flex-1 flex-col gap-2">
        {CANNED_REPLIES.map((c) => (
          <li key={c.id}>
            <button className="flex w-full items-center gap-2 rounded-[10px] border border-border bg-shell/50 px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-[#F2F4F7]">
              <CornerDownLeft className="h-4 w-4 shrink-0 text-blue" />
              <span className="truncate">{tr(c.labelKey, locale)}</span>
            </button>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
