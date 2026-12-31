'use client';

import { Translate, Timer, ShieldCheck, ChartLineUp } from '@phosphor-icons/react/dist/ssr';
import { t, type Locale } from '@/lib/i18n';
import { Reveal, staggerContainer, staggerItem } from './motion';
import { motion } from 'motion/react';
import { useReducedMotion } from 'motion/react';

const FEATURES = [
  { icon: Translate, t: 'pub.why_1_t', d: 'pub.why_1_d' },
  { icon: Timer, t: 'pub.why_2_t', d: 'pub.why_2_d' },
  { icon: ShieldCheck, t: 'pub.why_3_t', d: 'pub.why_3_d' },
  { icon: ChartLineUp, t: 'pub.why_4_t', d: 'pub.why_4_d' },
];

/** "Why learn here" — 4-up feature grid on a light section. */
export function WhyHere({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  return (
    <section id="why" className="bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t(locale, 'pub.why_title')}</h2>
        </Reveal>
        <motion.div
          className="mt-12 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-4"
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
        >
          {FEATURES.map((f) => (
            <motion.div
              key={f.t}
              variants={staggerItem(reduce)}
              className="group rounded-(--radius-card) border border-border bg-surface/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue/40 hover:bg-card hover:shadow-menu"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tint-blue text-blue transition-transform duration-300 group-hover:scale-110 group-hover:bg-blue group-hover:text-white">
                <f.icon className="h-6 w-6" weight="duotone" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold text-ink">{t(locale, f.t)}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{t(locale, f.d)}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
