'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { t, type Locale } from '@/lib/i18n';
import { Reveal, EASE } from './motion';

const STEPS = [
  { t: 'pub.lp_1_t', d: 'pub.lp_1_d', node: '01' },
  { t: 'pub.lp_2_t', d: 'pub.lp_2_d', node: '02' },
  { t: 'pub.lp_3_t', d: 'pub.lp_3_d', node: '03' },
];

/** Scroll-driven roadmap: progress line draws top→bottom as you scroll the section. */
export function LearningPath({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.75', 'end 0.6'],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="path" className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
      {/* ambient glows */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(45% 60% at 12% 10%, rgba(1,120,215,0.22), transparent 60%), radial-gradient(40% 55% at 88% 90%, rgba(220,142,6,0.14), transparent 60%)',
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="max-w-2xl">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{t(locale, 'pub.lp_title')}</h2>
          <p className="mt-3 text-base leading-relaxed text-white/65">{t(locale, 'pub.lp_sub')}</p>
        </Reveal>

        <div ref={ref} className="relative mt-14 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {/* progress spine */}
          <div className="absolute bottom-6 left-[22px] top-2 w-px bg-white/15 sm:left-1/2" aria-hidden>
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-blue via-blue-light to-gold"
              style={reduce ? { scaleY: 1 } : { scaleY }}
            />
          </div>
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.12} className="relative">
              <div className="flex gap-5 sm:flex-col sm:gap-0">
                <div className="flex flex-col items-center sm:items-start">
                  <motion.span
                    className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-navy font-heading text-sm font-bold text-gold shadow-[0_0_24px_rgba(1,120,215,0.35)]"
                    initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 + i * 0.15, ease: EASE }}
                  >
                    {s.node}
                  </motion.span>
                  {i < STEPS.length - 1 && (
                    <span className="mt-3 h-10 w-px bg-white/15 sm:hidden" aria-hidden />
                  )}
                </div>
                <div className="sm:mt-6">
                  <h3 className="font-heading text-xl font-bold">{t(locale, s.t)}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/65">{t(locale, s.d)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
