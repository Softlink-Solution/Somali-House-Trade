'use client';

import { Component, useEffect, useState, type ReactNode } from 'react';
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
      <WidgetBoundary>{children}</WidgetBoundary>
    </section>
  );
}

/** Loading skeleton + error boundary applied to every widget card body (spec §9). */
function WidgetBoundary({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);
  return (
    <WidgetErrorBoundary>
      {loading ? (
        <div className="flex h-full min-h-16 flex-col justify-center gap-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-shell" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-shell" />
        </div>
      ) : (
        children
      )}
    </WidgetErrorBoundary>
  );
}

class WidgetErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    if (this.state.error) {
      return <WidgetError onRetry={() => this.setState({ error: false })} />;
    }
    return this.props.children;
  }
}

/** Error state with Retry for widgets (spec §9). */
export function WidgetError({ onRetry, className }: { onRetry?: () => void; className?: string }) {
  const locale = readLocale();
  return (
    <div className={cn('flex min-h-24 flex-col items-center justify-center gap-2 text-sm text-muted', className)}>
      <span>{tr('widget.load_error', locale)}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-shell focus-visible:outline-2 focus-visible:outline-blue"
        >
          {tr('common.retry', locale)}
        </button>
      )}
    </div>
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
