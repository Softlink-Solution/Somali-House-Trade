'use client';

import { GRADING_QUEUE, type GradingItem } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { cn } from '@/lib/utils';

const KIND_CLS: Record<GradingItem['kind'], string> = {
  quiz: 'bg-tint-blue text-blue',
  assignment: 'bg-tint-gold text-gold-text',
  exam: 'bg-tint-green text-green-text',
};

/** Grading queue table — student / course / type / submitted / grade (spec §6). */
export function GradingQueue({ title }: { title: string }) {
  const locale = readLocale();
  if (!GRADING_QUEUE.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;

  return (
    <WidgetCard title={title}>
      <div className="hidden flex-1 flex-col overflow-hidden min-[768px]:flex">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[34%]" />
            <col className="w-[14%]" />
            <col className="w-[15%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              <th className="pb-1.5 pr-2 font-medium">{tr('gk.student', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('appr.course', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('gk.kind', locale)}</th>
              <th className="pb-1.5 pr-2 font-medium">{tr('appr.submitted', locale)}</th>
              <th className="pb-1.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {GRADING_QUEUE.map((g) => (
              <tr key={g.id} className="h-9 border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]">
                <td className="truncate py-1 pr-2 font-medium text-ink">{g.student}</td>
                <td className="truncate py-1 pr-2 text-muted">{g.course}</td>
                <td className="py-1 pr-2">
                  <span className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium', KIND_CLS[g.kind])}>
                    {tr(`gk.${g.kind}`, locale)}
                  </span>
                </td>
                <td className="num whitespace-nowrap py-1 pr-2 text-muted">{g.submitted}</td>
                <td className="py-1 text-right">
                  <button className="rounded-lg border border-border bg-card px-2 py-1 text-[11px] font-medium text-ink hover:bg-[#F7F8FA]">
                    {tr('gk.grade', locale)}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="flex-1 min-[768px]:hidden">
        {GRADING_QUEUE.map((g) => (
          <li key={g.id} className="flex items-center justify-between gap-3 border-b border-border/60 py-3 last:border-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{g.student}</p>
              <p className="truncate text-xs text-muted">{g.course} · {g.submitted}</p>
            </div>
            <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', KIND_CLS[g.kind])}>
              {tr(`gk.${g.kind}`, locale)}
            </span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
