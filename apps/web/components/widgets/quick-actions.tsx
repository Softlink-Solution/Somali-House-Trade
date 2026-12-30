'use client';

import Link from 'next/link';
import { BookOpen, GraduationCap, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard } from './widget-card';

const DEFAULT_ACTIONS = [
  { icon: ImageIcon, labelKey: 'page.admin_images', href: '/admin/images' },
  { icon: BookOpen, labelKey: 'nav.courses', href: '/courses' },
  { icon: GraduationCap, labelKey: 'nav.teachers', href: '/teachers' },
  { icon: ShieldCheck, labelKey: 'nav.security', href: '/security' },
] as const;

export interface QuickAction {
  icon: LucideIcon;
  labelKey: string;
  href: string;
}

/** Quick actions card (spec §11 additions). */
export function QuickActions({ title, actions }: { title?: string; actions?: QuickAction[] }) {
  const locale = readLocale();
  const items: readonly QuickAction[] = actions ?? DEFAULT_ACTIONS;
  return (
    <WidgetCard title={title ?? tr('quick.title', locale)}>
      <div className="flex flex-1 flex-col gap-2">
        {items.map((a) => {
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
