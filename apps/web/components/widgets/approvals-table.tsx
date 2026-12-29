'use client';

import { useState } from 'react';
import { APPROVALS, type Approval } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { DetailDrawer, type DrawerField } from './detail-drawer';
import { cn } from '@/lib/utils';

const STATUS_CLS: Record<Approval['status'], string> = {
  pending: 'bg-tint-gold text-gold-text',
  approved: 'bg-tint-green text-green-text',
  changes: 'bg-tint-blue text-blue',
};

const STATUS_KEY: Record<Approval['status'], string> = {
  pending: 'appr.pending',
  approved: 'appr.approved',
  changes: 'appr.changes',
};

/** Course approvals table — all columns fit, no horizontal scroll. */
export function ApprovalsTable({ title }: { title: string }) {
  const locale = readLocale();
  const [sel, setSel] = useState<Approval | null>(null);

  if (!APPROVALS.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  const fields: DrawerField[] = sel
    ? [
        { label: tr('appr.course', locale), value: sel.course },
        { label: tr('appr.teacher', locale), value: sel.teacher },
        { label: tr('appr.submitted', locale), value: sel.submitted },
        { label: tr('appr.lessons', locale), value: String(sel.lessons) },
        { label: tr('gw.status', locale), value: tr(STATUS_KEY[sel.status], locale) },
        { label: 'ID', value: sel.id },
      ]
    : [];

  return (
    <WidgetCard title={title}>
      {/* Desktop/tablet: compact fixed-layout table */}
      <div className="hidden flex-1 flex-col overflow-hidden min-[768px]:flex">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[22%]" />
            <col className="w-[13%]" />
            <col className="w-[18%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-1.5 pr-2 font-medium">{tr('appr.course', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('appr.teacher', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('appr.submitted', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('gw.status', locale)}</th>
              <th className="pb-1.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {APPROVALS.map((a) => (
              <tr
                key={a.id}
                onClick={() => setSel(a)}
                className="h-9 cursor-pointer border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]"
              >
                <td className="py-1 pr-2">
                  <span className="block truncate font-medium text-ink">{a.course}</span>
                  <span className="block truncate text-[11px] text-muted">{a.id} · {a.lessons} {tr('appr.lessons', locale).toLowerCase()}</span>
                </td>
                <td className="truncate py-1 pr-2 text-muted">{a.teacher}</td>
                <td className="num whitespace-nowrap py-1 pr-2 text-muted">{a.submitted}</td>
                <td className="py-1 pr-2">
                  <span className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_CLS[a.status])}>
                    {tr(STATUS_KEY[a.status], locale)}
                  </span>
                </td>
                <td className="py-1 text-right">
                  <button
                    onClick={(e) => { e.stopPropagation(); setSel(a); }}
                    className="rounded-lg border border-border bg-card px-2 py-1 text-[11px] font-medium text-ink hover:bg-[#F7F8FA]"
                  >
                    {tr('appr.review', locale)}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="flex-1 min-[768px]:hidden">
        {APPROVALS.map((a) => (
          <li key={a.id}>
            <button
              onClick={() => setSel(a)}
              className="flex w-full items-center justify-between gap-3 border-b border-border/60 py-3 text-left last:border-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{a.course}</p>
                <p className="truncate text-xs text-muted">{a.teacher} · {a.submitted}</p>
              </div>
              <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', STATUS_CLS[a.status])}>
                {tr(STATUS_KEY[a.status], locale)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <DetailDrawer
        open={!!sel}
        title={sel?.course ?? ''}
        subtitle={sel ? `${sel.id} · ${sel.teacher}` : undefined}
        fields={fields}
        onClose={() => setSel(null)}
      />
    </WidgetCard>
  );
}
