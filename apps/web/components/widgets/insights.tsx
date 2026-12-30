'use client';

import Link from 'next/link';
import { ArrowRight, BadgeDollarSign, CheckCircle2, Headset } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { INSIGHTS, type InsightItem } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const ICONS = { dollar: BadgeDollarSign, check: CheckCircle2, headset: Headset } as const;
const TINTS = {
  blue: { box: 'bg-tint-blue', chip: 'bg-blue/10 text-blue' },
  green: { box: 'bg-tint-green', chip: 'bg-green/10 text-green-text' },
  gold: { box: 'bg-tint-gold', chip: 'bg-gold/15 text-gold-text' },
} as const;

/** Insights panel: "Insights" chip + attention rules (spec §5). */
export function InsightsPanel({ items = INSIGHTS }: { items?: InsightItem[] }) {
  const locale = readLocale();
  if (!items.length) {
    return <WidgetCard><WidgetEmpty /></WidgetCard>;
  }
  return (
    <WidgetCard>
      <div className="mb-2 flex items-center gap-2">
        <span className="rounded-full bg-navy px-2.5 py-0.5 text-xs font-medium text-white">
          {tr('insights.chip', locale)}
        </span>
      </div>
      <h3 className="mb-2 font-heading text-[15px] font-semibold text-ink">
        {tr('insights.heading', locale)}
      </h3>
      <ul className="flex flex-1 flex-col gap-2">
        {items.map((ins: InsightItem) => {
          const Icon = ICONS[ins.icon];
          const tint = TINTS[ins.tint];
          return (
            <li key={ins.id} className={cn('flex flex-1 flex-col justify-center rounded-xl p-3', tint.box)}>
              <div className="flex items-center gap-2">
                <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/70', tint.chip)}>
                  <Icon className="h-4 w-4" />
                </span>
                <p className="text-sm font-semibold text-ink">{tr(ins.titleKey, locale)}</p>
              </div>
              <p className="mt-1.5 pl-[38px] text-xs leading-relaxed text-muted">{tr(ins.line1Key, locale)}</p>
              <p className="pl-[38px] text-xs leading-relaxed text-muted">{tr(ins.line2Key, locale)}</p>
              <Link
                href={ins.href}
                className="mt-2 ml-[38px] inline-flex items-center gap-1 text-xs font-semibold text-blue hover:underline"
              >
                {tr(ins.linkKey, locale)}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
