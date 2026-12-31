'use client';

import { useState } from 'react';
import { ArrowLeft, Play, YoutubeLogo } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';
import { cn } from '@/lib/utils';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { CurriculumLesson } from '@/lib/catalog-api';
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

/**
 * "Preview this course" — modal listing the free preview lessons.
 * YouTube embeds (youtube-nocookie) load only after a lesson is clicked.
 */
export function PreviewModal({
  lessons,
  locale,
  triggerLabel,
  triggerClassName,
}: {
  lessons: CurriculumLesson[];
  locale: Locale;
  triggerLabel?: string;
  triggerClassName?: string;
}) {
  const playable = lessons.filter((l) => l.videoUrl && youtubeId(l.videoUrl));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const activeLesson = playable.find((l) => l.videoUrl === active);
  const activeId = activeLesson?.videoUrl ? youtubeId(activeLesson.videoUrl) : null;

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setActive(null); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn('w-full', triggerClassName)}>
          <Play className="h-4 w-4" weight="fill" /> {triggerLabel ?? t(locale, 'pub.preview_this')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {activeLesson ? (
              <button
                type="button"
                onClick={() => setActive(null)}
                className="flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline"
                aria-label={t(locale, 'pub.show_less')}
              >
                <ArrowLeft className="h-4 w-4" /> {t(locale, 'pub.preview_this')}
              </button>
            ) : (
              t(locale, 'pub.preview_this')
            )}
          </DialogTitle>
        </DialogHeader>

        {activeLesson && activeId ? (
          <div className="space-y-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeId}?autoplay=1&rel=0&modestbranding=1`}
                title={activeLesson.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p className="text-sm font-semibold text-ink">{activeLesson.title}</p>
          </div>
        ) : playable.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">{t(locale, 'pub.no_preview')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {playable.map((l, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setActive(l.videoUrl!)}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-surface/60"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
                    <Play className="ml-0.5 h-4 w-4" weight="fill" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{l.title}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase text-muted">
                      <YoutubeLogo className="h-3.5 w-3.5 text-red-600" weight="duotone" />
                      {t(locale, 'pub.watch_on')}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{fmtDur(l.durationSec, l.durationMin)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
