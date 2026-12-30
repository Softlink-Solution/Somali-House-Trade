'use client';

import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { CollectionData } from '@/lib/sample-data';

/** One wave layer: sine-ish top edge over `width`, filled down to `bottom`. */
function wavePath(width: number, surfaceY: number, amp: number, bottom: number): string {
  const wave = 17.5; // half-wavelength; two per 35px period → seamless at -70px drift
  let d = `M0 ${surfaceY}`;
  for (let x = 0; x < width; x += wave * 2) {
    d += ` q${wave / 2} ${-amp} ${wave} 0 t${wave} 0`;
  }
  return `${d} L${width} ${bottom} L0 ${bottom} Z`;
}

/** Collection ring: 140px circle, 2px blue border, animated two-layer wave (spec §5). */
export function CollectionRing({ data, title }: { data: CollectionData; title: string }) {
  const locale = readLocale();
  if (!data.paidAmount && !data.pendingAmount) {
    return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  }

  const SIZE = 140;
  const CX = SIZE / 2;
  const levelY = SIZE * (1 - data.paidPct / 100); // water surface from top

  return (
    <WidgetCard title={title}>
      <div className="flex flex-1 flex-col items-center justify-center">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-[140px] w-[140px]">
          <defs>
            <clipPath id="collection-clip">
              <circle cx={CX} cy={CX} r={CX - 2} />
            </clipPath>
          </defs>
          {/* Track */}
          <circle cx={CX} cy={CX} r={CX - 2} fill="#F5F7F9" stroke="#E8ECF1" strokeWidth="2" />
          {/* Water (clipped) */}
          <g clipPath="url(#collection-clip)">
            <g className="wave-drift" style={{ transformOrigin: '0 0' }}>
              <path d={wavePath(SIZE * 2, levelY - 4, 5, SIZE)} fill="#B9DDF8" />
              <path d={wavePath(SIZE * 2, levelY, 4, SIZE)} fill="#0178D7" />
            </g>
          </g>
          {/* Border ring on top */}
          <circle cx={CX} cy={CX} r={CX - 2} fill="none" stroke="#0178D7" strokeWidth="2" />
          <text x={CX} y={CX - 2} textAnchor="middle" className="num" fontSize="24" fontWeight="700" fill="#0F1728" fontFamily="Plus Jakarta Sans, sans-serif">
            {data.paidPct}%
          </text>
          <text x={CX} y={CX + 16} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B1220">
            {tr('collection.paid', locale)}
          </text>
        </svg>

        {/* Legend */}
        <div className="mt-3 w-full space-y-1.5">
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
