'use client';

import { useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { t, type Locale } from '@/lib/i18n';
import { Reveal } from './motion';
import { cn } from '@/lib/utils';

const FAQ_KEYS = [1, 2, 3, 4, 5];

/** Two-column FAQ with keyboard-accessible accordion (button + aria-expanded). */
export function Faq({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState<number | null>(1);

  return (
    <section id="faq" className="bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 min-[768px]:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t(locale, 'pub.faq_title')}</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 min-[768px]:grid-cols-2 min-[1024px]:gap-x-10">
          {FAQ_KEYS.map((n, i) => {
            const isOpen = open === n;
            return (
              <Reveal key={n} delay={(i % 2) * 0.08}>
                <div
                  className={cn(
                    'overflow-hidden rounded-(--radius-card) border bg-card shadow-card transition-shadow',
                    isOpen ? 'border-blue/40 shadow-menu' : 'border-border',
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${n}`}
                    id={`faq-btn-${n}`}
                    onClick={() => setOpen(isOpen ? null : n)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  >
                    <span className="font-heading text-[15px] font-bold leading-snug text-ink">{t(locale, `pub.faq_${n}_q`)}</span>
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300',
                        isOpen ? 'rotate-45 bg-blue text-white' : 'bg-shell text-muted',
                      )}
                    >
                      <Plus className="h-4 w-4" weight="bold" />
                    </span>
                  </button>
                  <div
                    id={`faq-panel-${n}`}
                    role="region"
                    aria-labelledby={`faq-btn-${n}`}
                    className="grid transition-[grid-template-rows] duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{t(locale, `pub.faq_${n}_d`)}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
