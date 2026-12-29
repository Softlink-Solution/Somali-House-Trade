'use client';

import { MessageSquare, Mail, Ticket } from 'lucide-react';
import { SUPPORT_QUEUE, type QueueItem } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<QueueItem['channel'], LucideIcon> = {
  chat: MessageSquare,
  email: Mail,
  ticket: Ticket,
};

const STATUS_CLS: Record<QueueItem['status'], string> = {
  open: 'bg-tint-blue text-blue',
  pending: 'bg-tint-gold text-gold-text',
  resolved: 'bg-tint-green text-green-text',
};

const STATUS_KEY: Record<QueueItem['status'], string> = {
  open: 'q.open',
  pending: 'q.pending',
  resolved: 'q.resolved',
};

function waitLabel(min: number, locale: string): string {
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

/** Support queue table — name / channel / topic / wait / status (spec §6). */
export function SupportQueue({ title }: { title: string }) {
  const locale = readLocale();
  if (!SUPPORT_QUEUE.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  return (
    <WidgetCard title={title}>
      <div className="hidden flex-1 flex-col overflow-hidden min-[768px]:flex">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[20%]" />
            <col className="w-[12%]" />
            <col className="w-[36%]" />
            <col className="w-[12%]" />
            <col className="w-[20%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-1.5 pr-2 font-medium">{tr('tx.customer', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('q.channel', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('q.topic', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('q.wait', locale)}</th>
              <th className="pb-1.5 font-medium">{tr('gw.status', locale)}</th>
            </tr>
          </thead>
          <tbody>
            {SUPPORT_QUEUE.map((q) => {
              const Icon = ICONS[q.channel];
              return (
                <tr key={q.id} className="h-9 border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]">
                  <td className="truncate py-1 pr-2 font-medium text-ink">{q.name}</td>
                  <td className="py-1 pr-2">
                    <span className="flex items-center gap-1.5 text-muted">
                      <Icon className="h-3.5 w-3.5" />
                      <span className="truncate">{tr(`ch.${q.channel}`, locale)}</span>
                    </span>
                  </td>
                  <td className="truncate py-1 pr-2 text-muted">{q.topic}</td>
                  <td className="num whitespace-nowrap py-1 pr-2 text-muted">{waitLabel(q.waitMin, locale)}</td>
                  <td className="py-1">
                    <span className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_CLS[q.status])}>
                      {tr(STATUS_KEY[q.status], locale)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="flex-1 min-[768px]:hidden">
        {SUPPORT_QUEUE.map((q) => {
          const Icon = ICONS[q.channel];
          return (
            <li key={q.id} className="flex items-center gap-3 border-b border-border/60 py-3 last:border-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tint-blue text-blue">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{q.name}</p>
                <p className="truncate text-xs text-muted">{q.topic} · {tr(`ch.${q.channel}`, locale)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num text-xs text-muted">{waitLabel(q.waitMin, locale)}</p>
                <span className={cn('mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_CLS[q.status])}>
                  {tr(STATUS_KEY[q.status], locale)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
