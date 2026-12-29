'use client';

import { Badge } from '@/components/ui/badge';
import { tr, readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Shared white card shell for dashboard widgets (spec §1/§5). */
export function WidgetCard({
  title,
  action,
  children,
  className,
  sample,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  sample?: boolean;
}) {
  const locale = readLocale();
  return (
    <section
      className={cn(
        'flex h-full min-h-0 flex-col rounded-[10px] border border-border bg-card p-3.5 shadow-card',
        className,
      )}
    >
      {(title || action || sample) && (
        <header className="mb-2.5 flex items-center gap-2">
          {title && <h3 className="font-heading text-[15px] font-semibold text-ink">{title}</h3>}
          {sample && (
            <Badge variant="secondary" className="border-border bg-shell text-[11px] text-muted">
              {tr('sample.badge', locale)}
            </Badge>
          )}
          {action && <div className="ml-auto">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Skeleton placeholder for widget loading state. */
export function WidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('h-full animate-pulse rounded-[10px] border border-border bg-card p-3.5', className)}>
      <div className="mb-3 h-4 w-1/3 rounded bg-shell" />
      <div className="h-full min-h-16 rounded-lg bg-shell" />
    </div>
  );
}

/** Empty state for widgets with no data. */
export function WidgetEmpty({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-24 items-center justify-center text-sm text-muted', className)}>
      {label ?? tr('common.empty', readLocale())}
    </div>
  );
}
