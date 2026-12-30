'use client';

import { useState } from 'react';
import { ArrowSquareOut, Play, YoutubeLogo } from '@phosphor-icons/react';
import { t, type Locale } from '@sth/shared';

/** Extract a YouTube video id from watch/embed/shorts/youtu.be URLs. */
export function youtubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  return m?.[1] ?? null;
}

/**
 * Click-to-load YouTube lesson player. The iframe (youtube-nocookie) is only
 * inserted after the user clicks — no YouTube request is made beforehand.
 */
export function LessonPlay({
  videoUrl,
  title,
  locale,
}: {
  videoUrl: string;
  title: string;
  locale: Locale;
}) {
  const [loaded, setLoaded] = useState(false);
  const id = youtubeId(videoUrl);
  if (!id) return null;

  if (!loaded) {
    return (
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-surface/60"
        aria-label={`${t(locale, 'pub.play_video')}: ${title}`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-white shadow-sm transition-transform group-hover:scale-105">
          <Play className="ml-0.5 h-4 w-4" weight="fill" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{title}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
            <YoutubeLogo className="h-3.5 w-3.5 text-red-600" weight="duotone" />
            {t(locale, 'pub.play_video')}
          </span>
        </span>
        <ArrowSquareOut className="h-4 w-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    );
  }

  return (
    <div className="px-5 py-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-card">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
