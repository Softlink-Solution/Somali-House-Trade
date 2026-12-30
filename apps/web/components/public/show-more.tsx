'use client';

import { useState, type ReactNode } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';

/** Clamps long text (~8 lines) with a Show more / Show less toggle. */
export function ShowMore({
  children,
  locale,
  lines = 8,
}: {
  children: ReactNode;
  locale: Locale;
  lines?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <div className={expanded ? '' : 'relative overflow-hidden'} style={expanded ? undefined : { maxHeight: `${lines * 1.7}em` }}>
        {children}
      </div>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue hover:underline"
        aria-expanded={expanded}
      >
        {expanded ? t(locale, 'pub.show_less') : t(locale, 'pub.show_more')}
        <CaretDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} weight="bold" />
      </button>
    </div>
  );
}
