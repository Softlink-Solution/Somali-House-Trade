'use client';

import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { GaugeSegment } from '@/lib/sample-data';

const SEG_COLORS: Record<GaugeSegment['color'], string> = {
  blue: '#0178D7',
  green: '#12B76A',
  gold: '#DC8E06',
};

// Angles measured clockwise from 12 o'clock. Arc = 240°, gap of 120° at the bottom.
const START = 240;
const SPAN = 240;
const GAP_DEG = 8; // visual separation between segments (must exceed 7px end-cap radius)

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const s = polar(cx, cy, r, a0);
  const e = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  // sweep=1 draws clockwise in screen coords (y down)
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

interface GaugeData {
  total: number;
  segments: GaugeSegment[];
}

/** Revenue sources gauge — 240° open arc, bottom gap, rounded ends (spec §5). */
export function RevenueGauge({ data, title }: { data: GaugeData; title: string }) {
  const locale = readLocale();
  const segs = data.segments.filter((s) => s.value > 0);
  if (!data.total || !segs.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const R = 58;
  const CX = 90;
  const CY = 92;

  // Segment angle ranges with gaps
  const ranges = (() => {
    const usable = SPAN - GAP_DEG * (segs.length - 1);
    let acc = 0;
    return segs.map((s) => {
      const frac = s.value / segs.reduce((t, x) => t + x.value, 0);
      const a0 = START + (SPAN - usable) / 2 + acc;
      acc += frac * usable;
      return { seg: s, a0, a1: START + (SPAN - usable) / 2 + acc };
    });
  })();

  const endCaps = [ranges[0], ranges[ranges.length - 1]];

  return (
    <WidgetCard title={title}>
      <div className="flex flex-1 flex-col justify-center">
      <svg viewBox="0 0 180 120" className="mx-auto w-full max-w-[220px]">
        {ranges.map(({ seg, a0, a1 }) => (
          <path
            key={seg.labelKey}
            d={arcPath(CX, CY, R, a0, a1)}
            fill="none"
            stroke={SEG_COLORS[seg.color]}
            strokeWidth="14"
            strokeLinecap="butt"
          />
        ))}
        {/* Rounded ends */}
        {endCaps.map(({ seg, a0, a1 }, i) => {
          const p = polar(CX, CY, R, i === 0 ? a0 : a1);
          return <circle key={i} cx={p.x} cy={p.y} r="7" fill={SEG_COLORS[seg.color]} />;
        })}
        <text x={CX} y={CY - 2} textAnchor="middle" fontSize="26" fontWeight="700" fill="#0F1728" fontFamily="Plus Jakarta Sans, sans-serif">
          ${(data.total / 1000).toFixed(1)}K
        </text>
        <text x={CX} y={CY + 15} textAnchor="middle" fontSize="10" fill="#667085">
          {tr('gauge.total', locale)}
        </text>
      </svg>
      </div>
      <div className="mt-1 space-y-1">
        {ranges.map(({ seg }) => (
          <div key={seg.labelKey} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SEG_COLORS[seg.color] }} />
              {tr(seg.labelKey, locale)}
            </span>
            <span className="num font-medium text-ink">${seg.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}
