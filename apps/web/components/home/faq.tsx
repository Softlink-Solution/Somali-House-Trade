'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Plus } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { EASE } from './motion';
import { cn } from '@/lib/utils';

const FAQ_KEYS = [1, 2, 3, 4, 5];
const PAY_METHODS = ['Zaad', 'eDahab', 'M-Pesa', 'Binance Pay'];

/**
 * FAQ — questions column on the left, one large answer panel on the
 * right (desktop). Collapses to an accordion on mobile.
 */
export function Faq({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(1);
  const reduce = useReducedMotion();

  return (
    <section id="faq" className="border-t border-line bg-mist px-4 py-14 text-ink-dark sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
          {/* questions */}
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-brand">
              <span className="h-px w-8 bg-brand" aria-hidden />
              FAQ
            </p>
            <h2 className="mt-3 font-heading text-[clamp(1.7rem,min(3vw,5.5vh),2.5rem)] font-extrabold leading-[1.05] tracking-tight">
              {t(locale, 'pub.faq_title')}
            </h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {FAQ_KEYS.map((n) => {
                const active = open === n;
                return (
                  <div key={n}>
                    <button
                      type="button"
                      aria-expanded={active}
                      aria-controls={`faq-panel-${n}`}
                      onClick={() => setOpen(active ? 0 : n)}
                      className={cn(
                        'group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors',
                        active ? 'text-ink-dark' : 'text-muted hover:text-ink-dark',
                      )}
                    >
                      <span className="flex items-baseline gap-4">
                        <span className={cn('font-mono text-xs font-bold', active ? 'text-brand' : 'text-muted/60')}>
                          {String(n).padStart(2, '0')}
                        </span>
                        <span className="font-heading text-base font-bold leading-snug sm:text-lg">
                          {t(locale, `pub.faq_${n}_q`)}
                        </span>
                      </span>
                      <Plus
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform duration-300',
                          active && 'rotate-45 text-brand',
                        )}
                        weight="bold"
                      />
                    </button>
                    {/* mobile accordion panel */}
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div
                          id={`faq-panel-${n}`}
                          role="region"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                          className="overflow-hidden lg:hidden"
                        >
                          <FaqAnswer locale={locale} n={n} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* large answer panel — desktop only */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+16px)] rounded-lg border border-line bg-white p-6 shadow-[0_24px_60px_rgba(0,28,83,0.12)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={open}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted/70">
                    {String(open).padStart(2, '0')} — {t(locale, `pub.faq_${open}_q`)}
                  </p>
                  <FaqAnswer locale={locale} n={open} large />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqAnswer({ locale, n, large = false }: { locale: Locale; n: number; large?: boolean }) {
  return (
    <div className={large ? 'mt-6' : 'px-1 pb-5 pl-9 pt-1'}>
      <p className={cn('leading-relaxed text-muted', large ? 'text-lg' : 'text-sm')}>
        {t(locale, `pub.faq_${n}_d`)}
      </p>
      {n === 2 && (
        <div className="mt-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted/70">
            {t(locale, 'pub.payments_title')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PAY_METHODS.map((m) => (
              <span
                key={m}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-mist px-3 py-1.5 text-xs font-bold text-ink-dark"
              >
                {m}
                <span className="rounded-sm bg-brand/20 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-ink-dark">
                  {t(locale, 'pub.coming_soon')}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
