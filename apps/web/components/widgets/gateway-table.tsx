'use client';

import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { GatewayRow } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const STATUS_STYLE: Record<GatewayRow['status'], { key: string; cls: string }> = {
  active: { key: 'status.active', cls: 'bg-tint-green text-green-text' },
  setup: { key: 'status.needs_setup', cls: 'bg-[#FFF4E0] text-gold-text' },
  off: { key: 'status.off', cls: 'bg-shell text-muted' },
};

/** Payment gateway performance table (spec §5). */
export function GatewayTable({ data, title }: { data: GatewayRow[]; title: string }) {
  const locale = readLocale();
  if (!data.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  const max = Math.max(...data.map((d) => d.amount));

  return (
    <WidgetCard title={title}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-2 font-medium">{tr('gw.provider', locale)}</th>
              <th className="pb-2 text-right font-medium">{tr('gw.amount', locale)}</th>
              <th className="pb-2 font-medium">{tr('gw.share', locale)}</th>
              <th className="pb-2 text-right font-medium">{tr('gw.status', locale)}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((g) => (
              <tr key={g.id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 font-medium text-ink">{g.name}</td>
                <td className="num py-2.5 text-right">${g.amount.toLocaleString()}</td>
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-shell">
                      <div
                        className="h-full rounded-full bg-blue"
                        style={{ width: `${(g.amount / max) * 100}%` }}
                      />
                    </div>
                    <span className="num text-xs text-muted">{g.share}%</span>
                  </div>
                </td>
                <td className="py-2.5 text-right">
                  <span className={cn('inline-block rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_STYLE[g.status].cls)}>
                    {tr(STATUS_STYLE[g.status].key, locale)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
