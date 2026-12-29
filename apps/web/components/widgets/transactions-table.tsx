'use client';

import { useState } from 'react';
import { TRANSACTIONS, type Transaction } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { DetailDrawer, type DrawerField } from './detail-drawer';
import { cn } from '@/lib/utils';

const STATUS_CLS: Record<Transaction['status'], string> = {
  paid: 'bg-tint-green text-green-text',
  pending: 'bg-tint-gold text-gold-text',
  failed: 'bg-red/10 text-red-text',
  refunded: 'bg-shell text-muted',
};

/** Recent transactions — all columns fit, rows open a detail drawer. */
export function TransactionsTable({ title }: { title: string }) {
  const locale = readLocale();
  const [sel, setSel] = useState<Transaction | null>(null);

  if (!TRANSACTIONS.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const fields: DrawerField[] = sel
    ? [
        { label: tr('tx.customer', locale), value: sel.customer },
        { label: 'ID', value: sel.id },
        { label: tr('tx.course', locale), value: sel.course },
        { label: tr('tx.gateway', locale), value: sel.gateway },
        { label: tr('gw.amount', locale), value: `$${sel.amount.toLocaleString()}` },
        { label: tr('gw.status', locale), value: tr(`tx.${sel.status}`, locale) },
        { label: tr('tx.date', locale), value: sel.date },
      ]
    : [];

  return (
    <WidgetCard title={title}>
      {/* Desktop/tablet: compact table, every column visible */}
      <div className="hidden flex-1 flex-col overflow-hidden min-[768px]:flex">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[19%]" />
            <col className="w-[15%]" />
            <col className="w-[24%]" />
            <col className="w-[11%]" />
            <col className="w-[13%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-1.5 pr-2 font-medium">{tr('tx.customer', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('tx.order', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('tx.course', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('tx.gateway', locale)}</th>
              <th className="pb-1.5 pr-2 text-right font-medium">{tr('gw.amount', locale)}</th>
              <th className="pb-1.5 font-medium">{tr('gw.status', locale)}</th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTIONS.map((t) => (
              <tr
                key={t.id}
                onClick={() => setSel(t)}
                className="h-9 cursor-pointer border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]"
              >
                <td className="truncate py-1 pr-2 font-medium text-ink">{t.customer}</td>
                <td className="py-1 pr-2">
                  <span className="num block truncate text-xs font-medium text-ink">{t.id}</span>
                  <span className="block whitespace-nowrap text-[11px] text-muted">{t.date}</span>
                </td>
                <td className="truncate py-1 pr-2 text-muted">{t.course}</td>
                <td className="truncate py-1 pr-2 text-muted">{t.gateway}</td>
                <td className="num truncate py-1 pr-2 text-right font-medium text-ink">${t.amount.toLocaleString()}</td>
                <td className="py-1">
                  <span className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_CLS[t.status])}>
                    {tr(`tx.${t.status}`, locale)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="flex-1 min-[768px]:hidden">
        {TRANSACTIONS.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => setSel(t)}
              className="flex w-full items-center justify-between gap-3 border-b border-border/60 py-3 text-left last:border-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{t.customer}</p>
                <p className="truncate text-xs text-muted">{t.id} · {t.course} · {t.gateway}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="num text-sm font-medium text-ink">${t.amount.toLocaleString()}</p>
                <p className={cn('text-[11px] font-medium', STATUS_CLS[t.status].split(' ').pop())}>{tr(`tx.${t.status}`, locale)}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <DetailDrawer
        open={!!sel}
        title={sel?.customer ?? ''}
        subtitle={sel ? `${sel.id} · ${sel.date}` : undefined}
        fields={fields}
        onClose={() => setSel(null)}
      />
    </WidgetCard>
  );
}
