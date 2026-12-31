'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import type { CourseCardData } from '@/lib/catalog-api';
import { CourseCard } from '@/components/public/course-card';
import { Reveal } from './motion';
import { cn } from '@/lib/utils';

const LEVELS = ['all', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;

/** Featured courses: level filter tabs + draggable/swipeable carousel. */
export function FeaturedCourses({ locale, courses }: { locale: Locale; courses: CourseCardData[] }) {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('all');
  const items = useMemo(
    () => (level === 'all' ? courses : courses.filter((c) => c.level === level)),
    [courses, level],
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: false });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update, items.length]);

  function scroll(dir: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-carousel-card]');
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  // pointer drag (mouse + touch); scroll-snap suspended while dragging
  function onPointerDown(e: React.PointerEvent) {
    const el = trackRef.current;
    if (!el || e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { down: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };
    el.setPointerCapture(e.pointerId);
    el.style.scrollSnapType = 'none';
    el.style.cursor = 'grabbing';
  }
  function onPointerMove(e: React.PointerEvent) {
    const el = trackRef.current;
    if (!el || !drag.current.down) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    el.scrollLeft = drag.current.startScroll - dx;
  }
  const suppressClick = useRef(false);
  function onPointerUp(e: React.PointerEvent) {
    const el = trackRef.current;
    if (!el) return;
    if (drag.current.moved) suppressClick.current = true;
    setTimeout(() => { suppressClick.current = false; }, 0);
    drag.current.down = false;
    el.style.scrollSnapType = '';
    el.style.cursor = '';
    try { el.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }
  function onClickCapture(e: React.MouseEvent) {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  const btn =
    'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-ink shadow-menu backdrop-blur transition-all hover:bg-card hover:shadow-card disabled:pointer-events-none disabled:opacity-40 min-[768px]:flex';

  return (
    <section id="featured" className="bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {t(locale, 'pub.featured_title')}
            </h2>
            <p className="mt-2 text-base text-muted">{t(locale, 'pub.featured_sub')}</p>
          </div>
          {/* level filter tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-(--radius-pill) border border-border bg-surface p-1" role="tablist" aria-label={t(locale, 'pub.all_levels')}>
            {LEVELS.map((l) => (
              <button
                key={l}
                role="tab"
                aria-selected={level === l}
                onClick={() => setLevel(l)}
                className={cn(
                  'rounded-(--radius-pill) px-4 py-1.5 text-[13px] font-bold transition-all',
                  level === l ? 'bg-navy text-white shadow-card' : 'text-muted hover:bg-card hover:text-ink',
                )}
              >
                {l === 'all' ? t(locale, 'pub.level_all') : t(locale, `pub.level_${l}`)}
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="relative mt-10">
        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-label={t(locale, 'pub.featured_title')}
          style={{ touchAction: 'pan-y' }}
        >
          <div className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-5 px-4 min-[768px]:px-6">
            {items.map((c) => (
              <div key={c.id} data-carousel-card className="flex w-[300px] shrink-0 snap-start min-[640px]:w-[340px] min-[1024px]:w-[calc(33.333%-14px)]">
                <div className="w-full [&>a]:h-full">
                  <CourseCard course={c} locale={locale} />
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="w-full py-10 text-center text-sm text-muted">{t(locale, 'pub.no_results')}</p>
            )}
          </div>
        </div>
        <button type="button" className={cn(btn, 'left-2 min-[768px]:left-6')} onClick={() => scroll(-1)} disabled={!canPrev} aria-label={t(locale, 'pub.page_prev')}>
          <CaretLeft className="h-5 w-5" weight="bold" />
        </button>
        <button type="button" className={cn(btn, 'right-2 min-[768px]:right-6')} onClick={() => scroll(1)} disabled={!canNext} aria-label={t(locale, 'pub.page_next')}>
          <CaretRight className="h-5 w-5" weight="bold" />
        </button>
        <div className="mx-auto mt-2 flex max-w-7xl justify-center gap-1.5 min-[768px]:hidden" aria-hidden>
          {items.slice(0, 6).map((_, i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-border" />
          ))}
        </div>
      </Reveal>

      <div className="mx-auto mt-8 max-w-7xl px-4 min-[768px]:px-6">
        <Link href="/courses" className="inline-flex items-center gap-1 text-sm font-bold text-blue hover:underline">
          {t(locale, 'pub.view_all')} <CaretRight className="h-4 w-4" weight="bold" />
        </Link>
      </div>
    </section>
  );
}
