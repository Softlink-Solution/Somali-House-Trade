'use client';

import * as React from 'react';
import { CircleNotch, WarningCircle, ArrowClockwise } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {icon && (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-tint-blue text-blue">
          {icon}
        </span>
      )}
      <h3 className="font-heading text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

function ErrorState({ title = 'Something went wrong', description = 'We could not load this content. Please try again.', onRetry, retryLabel = 'Try again', className }: ErrorStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)} role="alert">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red/10 text-red">
        <WarningCircle className="h-7 w-7" weight="duotone" />
      </span>
      <h3 className="font-heading text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <ArrowClockwise className="h-4 w-4" /> {retryLabel}
        </Button>
      )}
    </div>
  );
}

function LoadingState({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-2.5 px-6 py-14 text-sm font-medium text-muted', className)} role="status">
      <CircleNotch className="h-5 w-5 animate-spin text-blue" />
      {label}
    </div>
  );
}

export { EmptyState, ErrorState, LoadingState };
