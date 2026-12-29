'use client';

import Link from 'next/link';
import { ArrowRight, BadgeDollarSign, CheckCircle2, Headset } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard } from './widget-card';
import type { InsightItem } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

const ICONS = { dollar: BadgeDollarSign, check: CheckCircle2, headset: Headset } as const;
const TINTS = {
  blue: { chip: 'bg-tint-blue text-blue', icon: 'text-blue' },
  green: { chip: 'bg-tint-green text-green-text', icon: 'text-green-text' },
  gold: { chip: 'bg-[#FFF4E0] text-gold-text', icon: 'text-gold' },
} as const;

/** "What needs attention" insight cards (spec §5). */
export function InsightsPanel({ items, title }: { items: InsightItem[]; title: string }) {
  const locale = readLocale();
  return (
    <WidgetCard title={title}>
      <ul className="space-y-2.5">
        {items.map((ins) => {
          const Icon = ICONS[ins.icon];
          const tint = TINTS[ins.tint];
          return (
            <li key={ins.id} className="rounded-xl border border-border bg-shell/50 p-3">
              <div className="flex items-center gap-2.5">
                <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tint.chip)}>
                  <Icon className="h-4 w-4" />
                </span>
                <p className="text-sm font-semibold text-ink">{tr(ins.titleKey, locale)}</p>
              </div>
              <p className="mt-1.5 pl-[42px] text-xs leading-relaxed text-muted">{tr(ins.line1Key, locale)}</p>
              <p className="pl-[42px] text-xs leading-relaxed text-muted">{tr(ins.line2Key, locale)}</p>
              <Link
                href={ins.href}
                className="mt-2 ml-[42px] inline-flex items-center gap-1 text-xs font-semibold text-blue hover:underline"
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
