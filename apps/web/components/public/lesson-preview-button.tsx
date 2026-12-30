'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { t, type Locale } from '@sth/shared';
import type { CurriculumLesson } from '@/lib/catalog-api';
import { youtubeId } from './lesson-play';

/** Inline preview link for a single free-preview lesson (YouTube loads on open). */
export function LessonPreviewButton({
  lesson,
  locale,
}: {
  lesson: CurriculumLesson;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const id = lesson.videoUrl ? youtubeId(lesson.videoUrl) : null;
  if (!id) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="shrink-0 text-xs font-bold text-blue hover:underline">
          {t(locale, 'pub.preview')}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">{lesson.title}</DialogTitle>
        </DialogHeader>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
              title={lesson.title}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
