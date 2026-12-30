'use client';

import { useState } from 'react';
import { CaretDown, CheckCircle, FileText, Play } from '@phosphor-icons/react';
import { t, tc, type Locale } from '@sth/shared';
import type { CurriculumModule } from '@/lib/catalog-api';
import { youtubeId } from './lesson-play';

function fmtDur(sec?: number | null, min?: number) {
  if (sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${m}:${String(s).padStart(2, '0')}`;
  }
  return min && min > 0 ? `${min} min` : '';
}

function moduleSeconds(m: CurriculumModule) {
  return m.lessons.reduce((s, l) => s + (l.durationSec ?? (l.durationMin || 0) * 60), 0);
}

function fmtTotal(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Keyboard-accessible curriculum accordion with expand/collapse all. */
export function CourseAccordion({
  modules,
  locale,
}: {
  modules: CurriculumModule[];
  locale: Locale;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  const allOpen = open.size === modules.length;

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(modules.map((_, i) => i)))}
          className="text-sm font-semibold text-blue hover:underline"
        >
          {allOpen ? t(locale, 'pub.collapse_all') : t(locale, 'pub.expand_all')}
        </button>
      </div>
      <div className="space-y-3">
        {modules.map((m, mi) => {
          const isOpen = open.has(mi);
          const panelId = `curr-panel-${mi}`;
          return (
            <div key={mi} className="overflow-hidden rounded-xl border border-border bg-card">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(mi)}
                className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-surface/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tint-blue font-heading text-sm font-bold text-blue">
                  {mi + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">{m.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {tc(locale, 'pub.lessons', m.lessons.length)} · {fmtTotal(moduleSeconds(m))}
                  </span>
                </span>
                <CaretDown className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} weight="bold" />
              </button>
              {isOpen && (
                <ul id={panelId} className="border-t border-border">
                  {m.lessons.map((l, li) => {
                    const playable = !!(l.videoUrl && youtubeId(l.videoUrl));
                    return (
                      <li key={li} className="flex items-center gap-3 border-b border-border/60 px-5 py-2.5 last:border-0">
                        {playable ? (
                          <Play className="h-4 w-4 shrink-0 text-blue" weight="fill" />
                        ) : l.preview ? (
                          <CheckCircle className="h-4 w-4 shrink-0 text-green-text" weight="fill" />
                        ) : (
                          <FileText className="h-4 w-4 shrink-0 text-muted" weight="duotone" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-sm text-ink">{l.title}</span>
                        {l.preview && (
                          <span className="shrink-0 rounded-full bg-tint-green px-2 py-0.5 text-[10px] font-bold uppercase text-green-text">
                            {t(locale, 'pub.preview')}
                          </span>
                        )}
                        <span className="shrink-0 text-xs text-muted">{fmtDur(l.durationSec, l.durationMin)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
