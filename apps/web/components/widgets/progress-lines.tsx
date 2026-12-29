'use client';

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { PROGRESS_LINES } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';

const SERIES = [
  { key: 'active' as const, color: '#001C53', labelKey: 'pl.active' },
  { key: 'avgProgress' as const, color: '#0178D7', labelKey: 'pl.progress' },
  { key: 'graded' as const, color: '#12B76A', labelKey: 'pl.graded' },
];

/** Teacher student-progress lines (spec §6). */
export function ProgressLines({ title }: { title: string }) {
  const locale = readLocale();
  if (!PROGRESS_LINES.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <div className="min-h-[150px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={PROGRESS_LINES} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="0" stroke="#F2F4F7" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} allowDecimals={false} width={36} />
            <Tooltip
              cursor={{ stroke: '#0178D7', strokeDasharray: '4 4' }}
              contentStyle={{ borderRadius: 10, border: '1px solid #E8ECF1', fontSize: 12, background: '#fff' }}
              formatter={(v, name) => [v, tr(`pl.${{ active: 'active', avgProgress: 'progress', graded: 'graded' }[name as string] ?? name}`, locale)]}
            />
            {SERIES.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5 text-xs text-muted">
            <span className="h-0.5 w-4 rounded" style={{ backgroundColor: s.color }} />
            {tr(s.labelKey, locale)}
          </span>
        ))}
      </div>
    </WidgetCard>
  );
}
