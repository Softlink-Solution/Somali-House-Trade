import Image from 'next/image';
import { BookOpen, Certificate, ChartLineUp, Play } from '@phosphor-icons/react/dist/ssr';
import { t, ti, type Locale } from '@/lib/i18n';
import { Reveal } from './motion';

const STEPS = [
  { icon: Play, t: 'pub.how_1_t', d: 'pub.how_1_d' },
  { icon: ChartLineUp, t: 'pub.how_2_t', d: 'pub.how_2_d' },
  { icon: Certificate, t: 'pub.how_3_t', d: 'pub.how_3_d' },
] as const;

const WHY = [1, 2, 3, 4] as const;

export interface StorySample {
  courseTitle: string;
  lessonTitle: string;
  durationMin: number;
  imageUrl: string | null;
}

/** Small "Sample" tag for illustrative details. */
function SampleTag({ locale }: { locale: Locale }) {
  return (
    <span className="rounded-sm border border-gold/50 bg-gold/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-gold">
      {t(locale, 'pub.sample_data')}
    </span>
  );
}

/**
 * Merged "How it works" + "Why learn here" — off-white section.
 * Sticky step list on the left, large product visuals on the right.
 * The player uses a real lesson title/thumbnail; invented figures are
 * tagged "Sample".
 */
export function ProductStory({ locale, sample }: { locale: Locale; sample: StorySample | null }) {
  return (
    <section className="relative border-t border-navy/10 bg-surface px-4 py-10 text-navy sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        {/* sticky text column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              {t(locale, 'pub.how_title')}
            </p>
            <h2 className="mt-3 font-heading text-[clamp(1.7rem,min(3vw,5.5vh),2.5rem)] font-extrabold leading-[1.05] tracking-tight">
              {t(locale, 'pub.how_sub')}
            </h2>
          </Reveal>

          <ol className="mt-7 space-y-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.08}>
                <li className="flex gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy text-gold">
                    <s.icon className="h-5 w-5" weight="bold" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-navy/50">
                      {String(i + 1).padStart(2, '0')}
                    </p>
                    <h3 className="mt-0.5 font-heading text-lg font-extrabold tracking-tight">{t(locale, s.t)}</h3>
                    <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-navy/70">{t(locale, s.d)}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>

          {/* why-here strip */}
          <Reveal delay={0.2} className="mt-6">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-navy/50">
              {t(locale, 'pub.why_title')}
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
              {WHY.map((n) => (
                <li key={n} className="flex items-baseline gap-2.5 text-sm">
                  <BookOpen className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-gold" weight="bold" />
                  <span>
                    <span className="font-bold text-navy">{t(locale, `pub.why_${n}_t`)}</span>
                    <span className="text-navy/60"> — {t(locale, `pub.why_${n}_d`)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* product visuals column — 2-up so the section fits one screen */}
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {/* 1 · lesson player — real lesson title + thumbnail */}
          <Reveal delay={0.05} className="min-w-0">
            <figure>
              <div className="overflow-hidden rounded-lg border border-navy/15 bg-navy shadow-[0_24px_60px_rgba(0,28,83,0.25)]">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
                  <span className="ml-3 truncate font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                    somali-trade-house / lesson
                  </span>
                  <span className="ml-auto"><SampleTag locale={locale} /></span>
                </div>
                <div className="relative flex aspect-[2/1] items-center justify-center overflow-hidden">
                  {sample?.imageUrl ? (
                    <Image
                      src={sample.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 55vw, 100vw"
                      className="object-cover opacity-70"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        background:
                          'radial-gradient(60% 80% at 60% 30%, rgba(1,120,215,0.35), transparent 60%), linear-gradient(180deg, #0a2a5e, #001c53)',
                      }}
                      aria-hidden
                    />
                  )}
                  <div className="absolute inset-0 bg-navy/40" aria-hidden />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm">
                    <Play className="ml-1 h-7 w-7 text-white" weight="fill" />
                  </span>
                  <span className="absolute bottom-4 left-4 font-mono text-[10px] tabular-nums text-white/70">
                    12:40 / {sample ? `${Math.floor(sample.durationMin)}:${String((sample.durationMin % 1) * 60 | 0).padStart(2, '0')}` : '28:05'}
                  </span>
                </div>
                <div className="px-4 pb-4 pt-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-[42%] rounded-full bg-gold" />
                  </div>
                  <p className="mt-2.5 truncate text-sm font-bold text-white">
                    {sample?.lessonTitle ?? t(locale, 'pub.how_1_t')}
                  </p>
                  {sample?.courseTitle && (
                    <p className="mt-0.5 truncate text-[11px] text-white/50">{sample.courseTitle}</p>
                  )}
                </div>
              </div>
              <figcaption className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-navy/50">
                {t(locale, 'pub.how_1_t')}
              </figcaption>
            </figure>
          </Reveal>

          {/* 2 · progress dashboard */}
          <Reveal delay={0.12} className="min-w-0">
            <figure>
              <div className="rounded-lg border border-navy/15 bg-white p-4 shadow-[0_24px_60px_rgba(0,28,83,0.12)]">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-navy/50">
                    {t(locale, 'learn.continue')}
                  </p>
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold tabular-nums text-blue">68%</span>
                    <SampleTag locale={locale} />
                  </span>
                </div>
                <p className="mt-3 font-heading text-lg font-extrabold tracking-tight">
                  {sample?.courseTitle ?? 'Smart Money and ICT'}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-navy/10">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-blue to-gold" />
                </div>
                <div className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/55">
                  {ti(locale, 'learn.progress', { done: '7', total: '11' })}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-navy/10 pt-4">
                  <span className="text-xs font-bold text-navy/60">{t(locale, 'pub.how_2_t')}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3 py-1.5 text-[11px] font-bold text-white">
                    <Play className="h-3 w-3" weight="fill" /> {t(locale, 'learn.continue_learning')}
                  </span>
                </div>
              </div>
              <figcaption className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-navy/50">
                {t(locale, 'pub.how_2_t')}
              </figcaption>
            </figure>
          </Reveal>

          {/* 3 · certificate */}
          <Reveal delay={0.18} className="min-w-0">
            <figure>
              <div className="relative overflow-hidden rounded-lg border-2 border-gold/60 bg-gradient-to-br from-[#fff8e8] to-[#f3e7c8] p-5 shadow-[0_24px_60px_rgba(0,28,83,0.15)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/emblem.png" alt="" className="h-10 w-10 rounded-md object-contain" />
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-navy/60">
                        Somali Trade House
                      </p>
                      <p className="font-heading text-sm font-extrabold tracking-tight text-navy">
                        {t(locale, 'pub.certificate_title')}
                      </p>
                    </div>
                  </div>
                  <SampleTag locale={locale} />
                </div>
                <p className="mt-6 font-heading text-2xl font-extrabold tracking-tight text-navy">
                  {t(locale, 'pub.certificate_name')}
                </p>
                <div className="mt-4 flex items-end justify-between border-t border-navy/15 pt-4">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-navy/50">ID</p>
                    <p className="font-mono text-sm font-bold tabular-nums text-navy">STH-2026-0842</p>
                  </div>
                  <Certificate className="h-10 w-10 text-gold" weight="duotone" />
                </div>
              </div>
              <figcaption className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-navy/50">
                {t(locale, 'pub.how_3_t')}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
