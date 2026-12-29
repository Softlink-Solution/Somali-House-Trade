'use client';

import { AlertTriangle, BadgeCheck, CreditCard, UserPlus } from 'lucide-react';
import { ACTIVITY, type ActivityItem } from '@/lib/sample-data';
import { tr, readLocale } from '@/lib/i18n';
import { WidgetCard, WidgetEmpty } from './widget-card';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<ActivityItem['icon'], LucideIcon> = {
  user: UserPlus,
  check: BadgeCheck,
  card: CreditCard,
  alert: AlertTriangle,
};

const TINTS: Record<ActivityItem['tint'], string> = {
  blue: 'bg-tint-blue text-blue',
  green: 'bg-tint-green text-green-text',
  gold: 'bg-tint-gold text-gold-text',
  red: 'bg-red/10 text-red-text',
};

const TIME_FALLBACK: Record<string, string> = {
  'notif.time.2h': 'act.1h',
  'notif.time.5h': 'act.1h',
  'notif.time.1d': 'notif.time.1d',
  'notif.time.2d': 'act.3d',
  'notif.time.3d': 'act.3d',
};

/** Recent activity feed (admin role). */
export function ActivityFeed({ title }: { title: string }) {
  const locale = readLocale();
  if (!ACTIVITY.length) return <WidgetCard title={title}><WidgetEmpty /></WidgetCard>;
  return (
    <WidgetCard title={title}>
      <ul className="flex-1 space-y-1 overflow-hidden">
        {ACTIVITY.map((a) => {
          const Icon = ICONS[a.icon];
          return (
            <li key={a.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-[#F7F8FA]">
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', TINTS[a.tint])}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="min-w-0 flex-1 truncate text-sm text-ink">{tr(a.textKey, locale)}</p>
              <span className="shrink-0 text-xs text-muted">{tr(TIME_FALLBACK[a.timeKey] ?? a.timeKey, locale)}</span>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}
