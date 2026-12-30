'use client';

import { useRef, useState, useEffect, type ReactNode } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

/** Scroll-snap carousel with arrow buttons; swipe works natively via overflow-x. */
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  function update() {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function scroll(dir: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-carousel-card]');
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  const btn =
    'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-ink shadow-menu transition-all hover:bg-shell hover:shadow-card disabled:pointer-events-none disabled:opacity-40 min-[768px]:flex';

  return (
    <div className="relative">
      <div
        ref={ref}
        className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-label={label}
      >
        <div className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-5 overflow-visible px-4 min-[768px]:px-6">
          {children}
        </div>
      </div>
      <button type="button" className={cn(btn, 'left-2 min-[768px]:left-6')} onClick={() => scroll(-1)} disabled={!canPrev} aria-label="Previous">
        <CaretLeft className="h-5 w-5" weight="bold" />
      </button>
      <button type="button" className={cn(btn, 'right-2 min-[768px]:right-6')} onClick={() => scroll(1)} disabled={!canNext} aria-label="Next">
        <CaretRight className="h-5 w-5" weight="bold" />
      </button>
    </div>
  );
}
