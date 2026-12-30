import * as React from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

function Pagination({ page, pageCount, onPageChange, className }: PaginationProps) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1)
    .filter((p, i, arr) => i === 0 || p !== arr[i - 1]);

  return (
    <nav className={cn('flex items-center gap-1.5', className)} aria-label="Pagination">
      <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPageChange?.(page - 1)} aria-label="Previous page">
        <CaretLeft className="h-4 w-4" />
      </Button>
      {pages.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
          <button
            type="button"
            onClick={() => onPageChange?.(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors',
              p === page ? 'bg-navy text-white shadow-card' : 'text-muted hover:bg-shell hover:text-ink',
            )}
          >
            {p}
          </button>
        </React.Fragment>
      ))}
      <Button variant="outline" size="icon-sm" disabled={page >= pageCount} onClick={() => onPageChange?.(page + 1)} aria-label="Next page">
        <CaretRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}

export { Pagination };
