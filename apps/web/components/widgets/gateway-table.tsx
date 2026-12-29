'use client';

import { Bitcoin, FlaskConical, Smartphone, Wallet } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import type { GatewayDatum, Period } from '@/lib/sample-data';
import { gateways } from '@/lib/sample-data';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<GatewayDatum['icon'], LucideIcon> = {
  zaad: Smartphone,
  edahab: Wallet,
  mpesa: Smartphone,
  binance: Bitcoin,
  mock: FlaskConical,
};

const TINTS: Record<GatewayDatum['icon'], string> = {
  zaad: 'bg-tint-green text-green-text',
  edahab: 'bg-tint-gold text-gold-text',
  mpesa: 'bg-tint-blue text-blue',
  binance: 'bg-[#EEF2F7] text-navy',
  mock: 'bg-shell text-muted',
};

const STATUS_DOT: Record<GatewayDatum['status'], string> = {
  active: '#12B76A',
  setup: '#DC8E06',
  off: '#98A2B3',
};

const STATUS_KEY: Record<GatewayDatum['status'], string> = {
  active: 'status.active',
  setup: 'status.needs_setup',
  off: 'status.off',
};

/** Payment gateway table — Gateway / Amount / Status (spec §5). */
export function GatewayTable({ period, title }: { period: Period; title: string }) {
  const locale = readLocale();
  const data = gateways(period);
  if (!data.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  return (
    <WidgetCard title={title}>
      {/* Desktop/tablet: real table */}
      <div className="hidden flex-1 overflow-hidden min-[768px]:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-2 font-medium">{tr('gw.provider', locale)}</th>
              <th className="pb-2 text-right font-medium">{tr('gw.amount', locale)}</th>
              <th className="pb-2 text-right font-medium">{tr('gw.status', locale)}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((g) => {
              const Icon = ICONS[g.icon];
              return (
                <tr
                  key={g.id}
                  data-gw={g.id}
                  className="h-10 cursor-pointer border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]"
                >
                  <td className="py-1.5">
                    <span className="flex items-center gap-2.5">
                      <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', TINTS[g.icon])}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-medium text-ink">{g.name}</span>
                    </span>
                  </td>
                  <td className="num py-1.5 text-right">${g.amount.toLocaleString()}</td>
                  <td className="py-1.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_DOT[g.status] }} />
                      {tr(STATUS_KEY[g.status], locale)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked label/value rows */}
      <ul className="min-[768px]:hidden">
        {data.map((g) => {
          const Icon = ICONS[g.icon];
          return (
            <li key={g.id} className="flex items-center gap-3 border-b border-border/60 py-3 last:border-0">
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', TINTS[g.icon])}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{g.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_DOT[g.status] }} />
                  {tr(STATUS_KEY[g.status], locale)}
                </p>
              </div>
              <span className="num text-sm font-medium text-ink">${g.amount.toLocaleString()}</span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
