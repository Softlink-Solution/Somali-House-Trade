'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard } from './widget-card';
import type { KpiDatum } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const DOT_COLORS = ['#0178D7', '#12B76A', '#DC8E06'];

function formatValue(v: number): { int: string; rest: string } {
  const s = v.toLocaleString('en-US');
  const idx = s.indexOf(',');
  if (idx === -1) return { int: s, rest: '' };
  return { int: s.slice(0, idx), rest: s.slice(idx) };
}

export function KpiCard({ kpi, dot, sample }: { kpi: KpiDatum; dot: number; sample?: boolean }) {
  const locale = readLocale();
  const { int, rest } = formatValue(kpi.value);
  const up = (kpi.trendPct ?? 0) >= 0;
  const good = kpi.trendPct === null ? null : up === kpi.goodWhenUp;

  return (
    <WidgetCard className="min-h-[104px] min-[768px]:min-h-[120px]" sample={sample}>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: DOT_COLORS[dot % 3] }} />
        <span className="text-xs font-medium text-muted">{tr(kpi.labelKey, locale)}</span>
      </div>
      <p className="num mt-2 font-heading text-[28px] font-bold leading-none text-ink min-[768px]:text-[36px]">
        {kpi.prefix}
        {int}
        <span className="text-muted">{rest}</span>
        {kpi.suffix && <span className="text-base font-semibold text-muted">{kpi.suffix}</span>}
      </p>
      <div className="mt-auto pt-3">
        {kpi.trendPct === null ? (
          <span className="inline-flex items-center rounded-full bg-shell px-2.5 py-1 text-xs text-muted">
            {tr('kpi.no_previous', locale)}
          </span>
        ) : (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
              good ? 'bg-tint-green text-green-text' : 'bg-red/10 text-red-text',
            )}
          >
            {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(kpi.trendPct)}% {tr('kpi.trend_since', locale)}
          </span>
        )}
      </div>
    </WidgetCard>
  );
}

export function KpiSkeleton() {
  return <WidgetCard className="min-h-[120px]"><div className="h-4 w-1/2 animate-pulse rounded bg-shell" /><div className="mt-3 h-8 w-2/3 animate-pulse rounded bg-shell" /></WidgetCard>;
}
