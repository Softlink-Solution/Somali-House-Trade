'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { RevenuePoint } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';

/** Daily revenue bars (spec §5). */
export function RevenueChart({ data, title }: { data: RevenuePoint[]; title: string }) {
  const locale = readLocale();
  if (!data.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF1" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#667085' }} axisLine={false} tickLine={false} interval={4} />
          <YAxis tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            cursor={{ fill: '#F7F8FA' }}
            formatter={(v) => [`$${Number(v).toLocaleString()}`, tr('widget.revenue', locale)]}
            contentStyle={{ borderRadius: 10, border: '1px solid #E8ECF1', fontSize: 12 }}
          />
          <Bar dataKey="value" fill="#0178D7" radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
        <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: '#0178D7' }} />
        {tr('widget.revenue', locale)}
      </div>
    </WidgetCard>
  );
}
