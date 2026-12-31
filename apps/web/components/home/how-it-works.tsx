'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { BookOpen, ChatsCircle, SealCheck } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { Reveal, EASE } from './motion';

const STEPS = [
  { icon: BookOpen, t: 'pub.how_1_t', d: 'pub.how_1_d' },
  { icon: ChatsCircle, t: 'pub.how_2_t', d: 'pub.how_2_d' },
  { icon: SealCheck, t: 'pub.how_3_t', d: 'pub.how_3_d' },
];

/** Three steps on a timeline whose connector draws as you scroll. */
export function HowItWorks({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.65'] });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="text-center">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t(locale, 'pub.how_title')}</h2>
          <p className="mt-2 text-base text-muted">{t(locale, 'pub.how_sub')}</p>
        </Reveal>

        <div ref={ref} className="relative mt-14 grid grid-cols-1 gap-12 min-[768px]:grid-cols-3 min-[768px]:gap-8">
          {/* drawing connector */}
          <div className="pointer-events-none absolute left-[19px] right-[19px] top-7 hidden h-0.5 bg-border min-[768px]:block" aria-hidden>
            <motion.div
              className="h-full w-full origin-left bg-gradient-to-r from-blue via-blue-light to-gold"
              style={reduce ? { scaleX: 1 } : { scaleX }}
            />
          </div>
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.12} className="relative flex flex-col items-center text-center">
              <motion.span
                className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white shadow-[0_10px_30px_rgba(0,28,83,0.35)]"
                initial={reduce ? false : { scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: 0.15 + i * 0.15, ease: EASE }}
              >
                <s.icon className="h-6 w-6" weight="duotone" />
                <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold font-heading text-[11px] font-bold text-navy">
                  {i + 1}
                </span>
              </motion.span>
              <h3 className="mt-5 font-heading text-lg font-bold text-ink">{t(locale, s.t)}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{t(locale, s.d)}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
