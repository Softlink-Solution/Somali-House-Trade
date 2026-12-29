'use client';

import Link from 'next/link';
import { BookOpen, Download, FileBarChart, UserPlus } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard } from './widget-card';

const ACTIONS = [
  { icon: BookOpen, labelKey: 'top.add_course', href: '/admin' },
  { icon: UserPlus, labelKey: 'quick.invite', href: '/admin#users' },
  { icon: FileBarChart, labelKey: 'top.new_report', href: '#reports' },
  { icon: Download, labelKey: 'quick.export', href: '#reports' },
] as const;

/** Quick actions card (spec §11 additions). */
export function QuickActions() {
  const locale = readLocale();
  return (
    <WidgetCard title={tr('quick.title', locale)}>
      <div className="flex flex-1 flex-col gap-2">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.labelKey}
              href={a.href}
              className="flex flex-1 items-center gap-2 rounded-[10px] border border-border bg-shell/50 px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-[#F2F4F7]"
            >
              <Icon className="h-4 w-4 shrink-0 text-blue" />
              <span className="truncate">{tr(a.labelKey, locale)}</span>
            </Link>
          );
        })}
      </div>
    </WidgetCard>
  );
}
