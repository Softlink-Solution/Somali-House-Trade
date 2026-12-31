'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { BookOpen, GraduationCap, SquaresFour } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';

function CountUp({ value, locale }: { value: number; locale: Locale }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const reduce = useReducedMotion();
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started.current) return;
        started.current = true;
        if (reduce || value === 0) {
          setDisplay(value);
          return;
        }
        const dur = 1400;
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(Math.round(value * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, reduce]);

  return (
    <span ref={ref} className="num font-heading text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
      {display.toLocaleString(locale === 'so' ? 'so-SO' : 'en-US')}
    </span>
  );
}

export function StatsStrip({
  locale,
  courses,
  teachers,
  categories,
}: {
  locale: Locale;
  courses: number;
  teachers: number;
  categories: number;
}) {
  const stats = [
    { icon: BookOpen, value: courses, label: t(locale, 'pub.stats_courses') },
    { icon: GraduationCap, value: teachers, label: t(locale, 'pub.stats_teachers') },
    { icon: SquaresFour, value: categories, label: t(locale, 'pub.stats_categories') },
  ];
  return (
    <section className="border-y border-border bg-card" aria-label={t(locale, 'pub.stats_title')}>
      <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-border px-4 py-10 min-[768px]:px-6">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-2 px-2 text-center">
            <s.icon className="h-6 w-6 text-blue" weight="duotone" />
            <CountUp value={s.value} locale={locale} />
            <span className="text-xs font-semibold text-muted sm:text-sm">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
