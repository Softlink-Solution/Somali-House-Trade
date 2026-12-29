'use client';

import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';

interface CollectionData {
  paidPct: number;
  paidAmount: number;
  pendingAmount: number;
}

/** Paid vs pending collection donut (spec §5). */
export function CollectionRing({ data, title }: { data: CollectionData; title: string }) {
  const locale = readLocale();
  const total = data.paidAmount + data.pendingAmount;
  if (!total) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const R = 62;
  const C = 2 * Math.PI * R;
  const paidFrac = data.paidAmount / total;

  return (
    <WidgetCard title={title}>
      <div className="flex items-center gap-5">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
            <circle cx="80" cy="80" r={R} fill="none" stroke="#F2F4F7" strokeWidth="18" />
            <circle
              cx="80" cy="80" r={R} fill="none"
              stroke="#0178D7" strokeWidth="18"
              strokeDasharray={`${paidFrac * C} ${C - paidFrac * C}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="num font-heading text-2xl font-bold text-ink">{data.paidPct}%</span>
            <span className="text-[11px] text-muted">{tr('collection.paid', locale)}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#0178D7' }} />
              {tr('collection.paid', locale)}
            </span>
            <span className="num font-medium text-ink">${data.paidAmount.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#DC8E06' }} />
              {tr('collection.pending', locale)}
            </span>
            <span className="num font-medium text-ink">${data.pendingAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}
