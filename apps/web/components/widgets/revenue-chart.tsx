'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { gateways, TOTAL_REVENUE, type Period } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';

const SHARE_COLORS: Record<string, string> = {
  zaad: '#12B76A',
  edahab: '#DC8E06',
  mpesa: '#001C53',
  binance: '#0178D7',
};

function fmtK(v: number): string {
  return v === 0 ? '$0' : `$${(v / 1000).toFixed(1)}K`;
}

/** Total revenue: headline value + thin daily bars + gateway share bar (spec §5). */
export function RevenueChart({
  data,
  period,
  title,
}: {
  data: { label: string; value: number }[];
  period: Period;
  title: string;
}) {
  const locale = readLocale();
  const gws = gateways(period).filter((g) => g.id !== 'mock');
  const total = gws.reduce((s, g) => s + g.amount, 0) || 1;

  return (
    <WidgetCard
      title={title}
      action={
        <Link
          href="/finance"
          className="rounded-md p-1 text-muted hover:bg-[#F7F8FA] hover:text-ink"
          aria-label={tr('nav.finance', locale)}
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      }
    >
      <div className="mb-1 flex items-baseline gap-2">
        <span className="num font-heading text-2xl font-bold text-ink">{fmtK(TOTAL_REVENUE)}</span>
        <span className="text-xs text-muted">{tr(`top.${period === 'month' ? 'this_month' : period === 'last' ? 'last_month' : 'custom'}`, locale)}</span>
      </div>

      {data.length === 0 ? (
        <WidgetEmpty />
      ) : (
        <div className="min-h-[110px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} barCategoryGap="35%">
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: '#667085' }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={40}
              />
              <Tooltip
                cursor={{ fill: '#F7F8FA' }}
                formatter={(v) => [`$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, tr('widget.revenue', locale)]}
                contentStyle={{ borderRadius: 10, border: '1px solid #E8ECF1', fontSize: 12 }}
              />
              <Bar dataKey="value" fill="#0178D7" radius={[3, 3, 0, 0]} maxBarSize={6} isAnimationActive />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Gateway share: 6px segmented bar + legend */}
      {gws.length > 0 && (
      <div className="mt-3">
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-shell">
          {gws.map((g) => (
            <div
              key={g.id}
              className="h-full"
              style={{ width: `${(g.amount / total) * 100}%`, backgroundColor: SHARE_COLORS[g.id] ?? '#667085' }}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {gws.map((g) => (
            <span key={g.id} className="flex items-center gap-1.5 text-xs text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SHARE_COLORS[g.id] ?? '#667085' }} />
              {g.name}
              <span className="num text-ink">{g.share}%</span>
            </span>
          ))}
        </div>
      </div>
      )}
    </WidgetCard>
  );
}
