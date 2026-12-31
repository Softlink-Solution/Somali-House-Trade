'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Play, ArrowDown } from '@phosphor-icons/react';
import { useRef, type ReactNode } from 'react';
import { t, ti, type Locale } from '@/lib/i18n';
import type { CourseCardData, CurriculumLesson } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { PreviewModal } from '@/components/public/preview-modal';
import { CourseCover } from '@/components/public/course-cover';
import { EASE } from './motion';

// Canvas is heavy — load it only on the client, after hydration.
const HeroCanvas = dynamic(() => import('./hero-canvas').then((m) => m.HeroCanvas), { ssr: false });

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-1">
      <motion.span
        className="block"
        initial={reduce ? { opacity: 0 } : { y: '110%' }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Gentle pointer tilt for the floating course card (fine pointers only). */
function Tilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  function onMove(e: React.PointerEvent) {
    if (reduce || !ref.current || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
  }
  function onLeave() {
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="transition-transform duration-200 ease-out will-change-transform"
    >
      {children}
    </div>
  );
}

export function Hero({
  locale,
  course,
  lessons,
}: {
  locale: Locale;
  course: CourseCardData | null;
  lessons: CurriculumLesson[];
}) {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-navy text-white">
      {/* chart scene */}
      <div className="absolute inset-0" aria-hidden>
        <HeroCanvas />
      </div>
      {/* depth gradients over the canvas */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,28,83,0.55) 0%, rgba(0,28,83,0.25) 40%, rgba(0,28,83,0.85) 100%), radial-gradient(60% 70% at 85% 20%, rgba(1,120,215,0.18), transparent 60%)',
        }}
        aria-hidden
      />
      {/* grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
        aria-hidden
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <span className="inline-flex items-center gap-2 rounded-(--radius-pill) border border-gold/40 bg-gold/15 px-4 py-1.5 text-xs font-bold text-gold backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
              </span>
              {t(locale, 'pub.hero_badge_live')}
            </span>
          </motion.div>

          <h1 className="mt-6 font-heading text-[44px] font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[68px]">
            <Line delay={0.15}>{t(locale, 'pub.hero_line1')}</Line>
            <Line delay={0.3}>
              <span className="bg-gradient-to-r from-gold via-[#f0b429] to-gold bg-clip-text text-transparent">
                {t(locale, 'pub.hero_line2')}
              </span>
            </Line>
          </h1>

          <motion.p
            className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
          >
            {t(locale, 'pub.hero_sub')}
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
          >
            <Link
              href="/courses"
              className="group inline-flex h-12 items-center gap-2 rounded-(--radius-pill) bg-blue px-7 text-[15px] font-bold text-white shadow-[0_8px_30px_rgba(1,120,215,0.5)] transition-all hover:bg-blue/90"
            >
              {t(locale, 'pub.hero_cta_courses')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center rounded-(--radius-pill) border border-white/25 bg-white/5 px-7 text-[15px] font-bold text-white backdrop-blur transition-colors hover:bg-white/15"
            >
              {t(locale, 'pub.hero_cta_start')}
            </Link>
          </motion.div>
        </div>

        {/* floating featured course card */}
        <motion.div
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          initial={{ opacity: 0, y: 48, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1, delay: 0.55, ease: EASE }}
        >
          <div
            className="absolute -inset-8 rounded-[48px] bg-gradient-to-br from-blue/25 via-transparent to-gold/20 blur-3xl"
            aria-hidden
          />
          {course ? (
            <Tilt>
              <div className="relative overflow-hidden rounded-(--radius-card) border border-white/15 bg-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                <Link href={`/courses/${course.slug}`} className="block">
                  <div className="relative">
                    <CourseCover
                      slug={course.slug}
                      icon={course.category.icon}
                      imageUrl={course.imageUrl}
                      alt={ti(locale, 'img.alt_course', { name: course.title })}
                      className="aspect-[16/10]"
                      iconClassName="h-14 w-14"
                      priority
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-navy/30 transition-colors group-hover:bg-navy/20">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-md transition-transform hover:scale-110">
                        <Play className="ml-1 h-7 w-7 text-white" weight="fill" />
                      </span>
                    </div>
                  </div>
                </Link>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-tint-blue px-2.5 py-1 text-blue">{course.category.name}</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 uppercase text-white/70">{course.language}</span>
                  </div>
                  <h2 className="mt-2.5 font-heading text-xl font-bold leading-snug text-white">{course.title}</h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/65">{course.summary}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-heading text-xs font-bold text-navy">
                        {course.teacher.name.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-white">{course.teacher.name}</p>
                        <p className="text-[11px] text-white/55">{t(locale, `pub.level_${course.level}`)}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-heading text-lg font-bold text-gold">
                        {formatPrice(course.priceCents, locale)}
                      </span>
                      {lessons.length > 0 && (
                        <PreviewModal lessons={lessons} locale={locale} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Tilt>
          ) : (
            <div className="relative overflow-hidden rounded-(--radius-card) border border-white/15 bg-white/10 p-8 text-center backdrop-blur-xl">
              <p className="text-white/70">{t(locale, 'pub.no_results')}</p>
            </div>
          )}

          {/* floating price chip */}
          {course && (
            <FloatingChip className="-left-4 top-8 hidden sm:block" delay={0.9}>
              <span className="num font-heading text-lg font-bold text-gold">{formatPrice(course.priceCents, locale)}</span>
            </FloatingChip>
          )}
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.div
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-white/50 md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        aria-hidden
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">{t(locale, 'pub.hero_scroll')}</span>
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
          <ArrowDown className="h-4 w-4" weight="bold" />
        </motion.span>
      </motion.div>
    </section>
  );
}

function FloatingChip({ children, className, delay }: { children: ReactNode; className?: string; delay: number }) {
  return (
    <motion.div
      className={`absolute rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md ${className ?? ''}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        y: { delay, duration: 4, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      {children}
    </motion.div>
  );
}
