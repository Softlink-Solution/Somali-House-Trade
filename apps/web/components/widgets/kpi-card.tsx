'use client';

import {
  ArrowDownRight, ArrowUpRight, Users, GraduationCap, Receipt, Bank,
  ChatCircle, Lifebuoy, Timer, BookOpen, Star, Certificate, type Icon,
} from '@phosphor-icons/react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard } from './widget-card';
import type { KpiDatum } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const ICONS: Record<string, Icon> = {
  students: Users,
  enrolments: GraduationCap,
  orders: Receipt,
  revenue: Bank,
  refunds: ArrowDownRight,
  payouts: Bank,
  chats: ChatCircle,
  tickets: Lifebuoy,
  reply: Timer,
  courses: BookOpen,
  pending: Star,
  score: Star,
  enrolled: GraduationCap,
  completed: Certificate,
};

const TONES = [
  { tile: 'bg-tint-blue text-blue', line: '#0178D7' },
  { tile: 'bg-tint-green text-green-text', line: '#12B76A' },
  { tile: 'bg-gold/15 text-gold-text', line: '#DC8E06' },
  { tile: 'bg-navy/10 text-navy', line: '#001C53' },
];

function sparkData(seed: string, n = 14): number[] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    out.push(30 + (h % 70));
  }
  return out;
}

function sparkPoints(data: number[], w = 96, h = 30) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  return data.map((v, i) => `${(i / (data.length - 1)) * w},${h - 3 - ((v - min) / range) * (h - 6)}`).join(' ');
}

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
  const IconCmp = ICONS[kpi.id] ?? GraduationCap;
  const tone = TONES[dot % TONES.length];
  const gid = `kpispark-${kpi.id}`;
  const pts = sparkPoints(sparkData(kpi.id + String(kpi.value)));

  return (
    <WidgetCard className="min-h-[128px] min-[768px]:min-h-[140px]" sample={sample}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted">{tr(kpi.labelKey, locale)}</p>
          <p className="num mt-1.5 font-heading text-[26px] font-bold leading-none tracking-tight text-ink min-[768px]:text-[32px]">
            {kpi.prefix}
            {int}
            <span className="text-base font-semibold text-muted">{rest}</span>
            {kpi.suffix && <span className="text-sm font-semibold text-muted">{kpi.suffix}</span>}
          </p>
        </div>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tone.tile)}>
          <IconCmp className="h-5 w-5" weight="duotone" />
        </span>
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        {kpi.trendPct === null ? (
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-shell px-2.5 py-1 text-xs text-muted">
            {tr('kpi.no_previous', locale)}
          </span>
        ) : (
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold',
              good ? 'bg-tint-green text-green-text' : 'bg-red/10 text-red-text',
            )}
          >
            {up ? <ArrowUpRight className="h-3.5 w-3.5" weight="bold" /> : <ArrowDownRight className="h-3.5 w-3.5" weight="bold" />}
            {Math.abs(kpi.trendPct)}% {tr('kpi.trend_since', locale)}
          </span>
        )}
        {kpi.trendPct !== null && (
          <svg viewBox="0 0 96 30" className="ml-auto h-8 w-14 shrink-0 overflow-visible min-[1024px]:w-24" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={tone.line} stopOpacity="0.25" />
                <stop offset="100%" stopColor={tone.line} stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={`0,30 ${pts} 96,30`} fill={`url(#${gid})`} />
            <polyline points={pts} fill="none" stroke={tone.line} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </WidgetCard>
  );
}

export function KpiSkeleton() {
  return <WidgetCard className="min-h-[140px]"><div className="h-4 w-1/2 animate-pulse rounded bg-shell" /><div className="mt-3 h-8 w-2/3 animate-pulse rounded bg-shell" /></WidgetCard>;
}
