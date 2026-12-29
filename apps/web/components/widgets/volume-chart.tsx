'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { VOLUME } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';

/** Weekly support volume — chats vs tickets (spec §6). */
export function VolumeChart({ title }: { title: string }) {
  const locale = readLocale();
  if (!VOLUME.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <div className="min-h-[150px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={VOLUME} margin={{ top: 4, right: 4, left: -18, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="0" stroke="#F2F4F7" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#667085' }} axisLine={false} tickLine={false} allowDecimals={false} width={36} />
            <Tooltip
              cursor={{ fill: '#F7F8FA' }}
              contentStyle={{ borderRadius: 10, border: '1px solid #E8ECF1', fontSize: 12, background: '#fff' }}
            />
            <Bar dataKey="chats" fill="#0178D7" radius={[3, 3, 0, 0]} maxBarSize={14} />
            <Bar dataKey="tickets" fill="#DC8E06" radius={[3, 3, 0, 0]} maxBarSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex gap-4">
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <span className="h-2 w-2 rounded-full bg-blue" /> {tr('vol.chats', locale)}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <span className="h-2 w-2 rounded-full bg-gold" /> {tr('vol.tickets', locale)}
        </span>
      </div>
    </WidgetCard>
  );
}
