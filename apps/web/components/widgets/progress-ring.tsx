'use client';

import { studentProgress } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';

const R = 52;
const CIRC = 2 * Math.PI * R;

/** Course progress ring (student role). */
export function ProgressRing({ title }: { title: string }) {
  const locale = readLocale();
  const { pct, done, total } = studentProgress();
  if (!total) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  const offset = CIRC * (1 - pct / 100);
  return (
    <WidgetCard title={title}>
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative h-32 w-32">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" stroke="#EEF1F5" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={R}
              fill="none"
              stroke="#0178D7"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="num font-heading text-2xl font-bold text-ink">{pct}%</span>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">
          <span className="num font-medium text-ink">{done}</span> {tr('learn.of', locale)}{' '}
          <span className="num font-medium text-ink">{total}</span> {tr('ring.done', locale)}
        </p>
      </div>
    </WidgetCard>
  );
}
