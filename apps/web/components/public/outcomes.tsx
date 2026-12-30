'use client';

import { useState } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';

const COLLAPSED = 6;

/** "What you'll learn" — two-column check grid, reveals after 6 items. */
export function OutcomesGrid({ outcomes, locale }: { outcomes: string[]; locale: Locale }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? outcomes : outcomes.slice(0, COLLAPSED);
  const hidden = outcomes.length - shown.length;

  return (
    <div>
      <ul className="grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
        {shown.map((o, i) => (
          <li key={i} className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm font-medium text-ink">
            <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-text" weight="duotone" />
            {o}
          </li>
        ))}
      </ul>
      {outcomes.length > COLLAPSED && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 text-sm font-semibold text-blue hover:underline"
        >
          {expanded ? t(locale, 'pub.show_less') : `${t(locale, 'pub.show_more')} (+${hidden})`}
        </button>
      )}
    </div>
  );
}
