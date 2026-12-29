'use client';

import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { GaugeSegment } from '@/lib/sample-data';

const SEG_COLORS: Record<GaugeSegment['color'], string> = {
  blue: '#0178D7',
  green: '#12B76A',
  gold: '#DC8E06',
};

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const s = polar(cx, cy, r, endDeg);
  const e = polar(cx, cy, r, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

interface GaugeData {
  total: number;
  segments: GaugeSegment[];
}

/** Revenue breakdown gauge — segmented arc with legend (spec §5). */
export function RevenueGauge({ data, title }: { data: GaugeData; title: string }) {
  const locale = readLocale();
  if (!data.total || !data.segments.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const cx = 90;
  const cy = 88;
  const r = 62;
  const start = -210; // 240° arc
  const span = 240;

  let acc = 0;
  const arcs = data.segments.map((s) => {
    const frac = s.value / data.total;
    const a0 = start + span * acc;
    acc += frac;
    return { ...s, a0, a1: start + span * acc };
  });

  return (
    <WidgetCard title={title}>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 180 140" className="h-36 w-36 shrink-0">
          <path
            d={arcPath(cx, cy, r, start, start + span)}
            fill="none" stroke="#F2F4F7" strokeWidth="14" strokeLinecap="round"
          />
          {arcs.map((s) => (
            <path
              key={s.labelKey}
              d={arcPath(cx, cy, r, s.a0, Math.max(s.a1, s.a0 + 0.5))}
              fill="none"
              stroke={SEG_COLORS[s.color]}
              strokeWidth="14"
              strokeLinecap="butt"
            />
          ))}
          <text x={cx} y={cy - 2} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0F1728" fontFamily="Plus Jakarta Sans, sans-serif">
            ${(data.total / 1000).toFixed(1)}k
          </text>
          <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#667085">
            {tr('gauge.total', locale)}
          </text>
        </svg>
        <div className="min-w-0 flex-1 space-y-1.5">
          {arcs.map((s) => (
            <div key={s.labelKey} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SEG_COLORS[s.color] }} />
                {tr(s.labelKey, locale)}
              </span>
              <span className="num font-medium text-ink">${s.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </WidgetCard>
  );
}
