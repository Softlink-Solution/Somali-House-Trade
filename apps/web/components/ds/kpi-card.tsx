'use client';

import type { Icon } from '@phosphor-icons/react';
import { ArrowDownRight, ArrowUpRight } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

function sparkPoints(data: number[], w = 120, h = 36) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  return data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - 4 - ((v - min) / range) * (h - 8)}`)
    .join(' ');
}

export interface KpiCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  icon: Icon;
  data: number[];
  tone?: 'blue' | 'green' | 'gold' | 'navy' | 'red';
  className?: string;
}

const TONES = {
  blue: 'bg-tint-blue text-blue',
  green: 'bg-tint-green text-green-text',
  gold: 'bg-gold/15 text-gold-text',
  navy: 'bg-navy/10 text-navy',
  red: 'bg-red/10 text-red',
};

export function KpiCard({ label, value, delta, deltaLabel, icon: IconCmp, data, tone = 'blue', className }: KpiCardProps) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className={cn('group relative overflow-hidden rounded-(--radius-card) border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-menu', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-muted">{label}</p>
          <p className="num mt-1.5 font-heading text-[28px] font-bold leading-none tracking-tight text-ink">{value}</p>
        </div>
        <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', TONES[tone])}>
          <IconCmp className="h-5.5 w-5.5" weight="duotone" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        {delta !== undefined ? (
          <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold', up ? 'bg-tint-green text-green-text' : 'bg-red/10 text-red')}>
            {up ? <ArrowUpRight className="h-3.5 w-3.5" weight="bold" /> : <ArrowDownRight className="h-3.5 w-3.5" weight="bold" />}
            {Math.abs(delta)}%{deltaLabel ? ` ${deltaLabel}` : ''}
          </span>
        ) : <span />}
        <svg viewBox="0 0 120 36" className="h-9 w-28 overflow-visible" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tone === 'green' ? '#12B76A' : tone === 'gold' ? '#DC8E06' : tone === 'navy' ? '#001C53' : '#0178D7'} stopOpacity="0.25" />
              <stop offset="100%" stopColor={tone === 'green' ? '#12B76A' : tone === 'gold' ? '#DC8E06' : tone === 'navy' ? '#001C53' : '#0178D7'} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,36 ${sparkPoints(data)} 120,36`} fill={`url(#spark-${label})`} />
          <polyline points={sparkPoints(data)} fill="none" stroke={tone === 'green' ? '#12B76A' : tone === 'gold' ? '#DC8E06' : tone === 'navy' ? '#001C53' : '#0178D7'} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
