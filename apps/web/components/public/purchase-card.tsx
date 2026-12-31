'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BellRinging, Check, DeviceMobile, MonitorPlay, Play, ShareNetwork } from '@phosphor-icons/react';
import { t, tc, type Locale } from '@sth/shared';
import { formatPrice } from '@/lib/format-price';
import type { CurriculumLesson } from '@/lib/catalog-api';
import { PreviewModal } from './preview-modal';
import { youtubeId } from './lesson-play';
import { EnrollButton } from './enroll-button';

/**
 * Sticky purchase/preview card. The 16:9 preview shows the first playable
 * lesson's title; clicking opens the preview modal (YouTube loads on click).
 */
export function PurchaseCard({
  slug,
  priceCents,
  lessons,
  totalLessons,
  hoursLabel,
  locale,
}: {
  slug: string;
  priceCents: number;
  lessons: CurriculumLesson[];
  totalLessons: number;
  hoursLabel: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);
  const playable = lessons.filter((l) => l.videoUrl && youtubeId(l.videoUrl));
  // Free courses can preview every playable lesson; paid courses only the
  // lessons explicitly flagged as previews.
  const previewLessons = priceCents === 0
    ? playable
    : lessons.filter((l) => l.preview && l.videoUrl && youtubeId(l.videoUrl));
  const first = previewLessons[0];

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-menu">
      {/* 16:9 preview */}
      <div className="relative aspect-video bg-navy">
        {first ? (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_20%_10%,rgba(1,120,215,0.5),transparent_60%),radial-gradient(50%_80%_at_85%_90%,rgba(220,142,6,0.35),transparent_60%)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-transform hover:scale-105">
                <Play className="ml-1 h-6 w-6" weight="fill" />
              </span>
              <p className="line-clamp-2 max-w-[90%] text-sm font-semibold text-white/90">{first.title}</p>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3">
              <PreviewModal lessons={previewLessons} locale={locale} triggerLabel={t(locale, 'pub.preview_this')} />
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center p-4">
            <PreviewModal lessons={previewLessons} locale={locale} />
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="num font-heading text-3xl font-extrabold tracking-tight text-ink">
          {formatPrice(priceCents, locale)}
        </p>

        <div className="mt-4 space-y-2.5">
          {priceCents === 0 ? (
            <EnrollButton slug={slug} locale={locale} />
          ) : (
            <Link
              href="/register"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-blue text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(1,120,215,0.4)] transition-colors hover:bg-blue/90"
            >
              <BellRinging className="h-5 w-5" weight="duotone" /> {t(locale, 'pub.get_notified')}
            </Link>
          )}
          <a
            href="#course-content"
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold text-ink transition-colors hover:bg-surface"
          >
            <MonitorPlay className="h-4 w-4 text-blue" weight="duotone" /> {t(locale, 'pub.course_content')}
          </a>
        </div>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-muted/80">{t(locale, 'pub.risk_disclaimer')}</p>

        <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm text-ink">
          <li className="flex items-center gap-2.5">
            <MonitorPlay className="h-4 w-4 shrink-0 text-blue" weight="duotone" />
            {tc(locale, 'pub.inc_video', playable.length)}
          </li>
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 shrink-0 text-blue" weight="bold" />
            {tc(locale, 'pub.inc_lessons', totalLessons)}
          </li>
          <li className="flex items-center gap-2.5">
            <Check className="h-4 w-4 shrink-0 text-blue" weight="bold" />
            {hoursLabel} {t(locale, 'pub.inc_hours')}
          </li>
          <li className="flex items-center gap-2.5">
            <DeviceMobile className="h-4 w-4 shrink-0 text-blue" weight="duotone" />
            {t(locale, 'pub.inc_mobile')}
          </li>
        </ul>

        <button
          type="button"
          onClick={share}
          className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold text-ink transition-colors hover:bg-surface"
        >
          {copied ? <Check className="h-4 w-4 text-green-text" weight="bold" /> : <ShareNetwork className="h-4 w-4" weight="duotone" />}
          {copied ? t(locale, 'pub.link_copied') : t(locale, 'pub.share')}
        </button>
      </div>
    </div>
  );
}
