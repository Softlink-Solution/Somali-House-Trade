'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { List, X } from '@phosphor-icons/react';
import { tr, setLocale, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/courses', key: 'pub.nav_courses' },
  { href: '/teachers', key: 'pub.nav_teachers' },
  { href: '/about', key: 'pub.nav_about' },
  { href: '/contact', key: 'pub.nav_contact' },
];

const H_TOP = 72;
const H_DOCK = 56;

function LangSwitch({ locale, switchLocale }: { locale: Locale; switchLocale: (l: Locale) => void }) {
  return (
    <div className="hidden items-center rounded-md border border-slate-200 p-0.5 sm:flex" role="group" aria-label="Language">
      {(['en', 'so'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchLocale(l)}
          className={cn(
            'rounded px-2 py-1 text-[11px] font-bold uppercase transition-colors',
            locale === l ? 'bg-[#DC8E06] text-navy' : 'text-slate-500 hover:text-[#001B52]',
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/**
 * Single fixed public header — full width, no margins or rounding.
 * 72px at the top, smoothly shrinking to 56px on scroll; exposes the
 * live height as --header-h so sticky bars and anchors stay below it.
 */
export function PublicHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const barRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef(H_TOP);
  const targetRef = useRef(H_TOP);
  const rafRef = useRef(0);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const apply = (h: number) => {
      if (barRef.current) barRef.current.style.height = `${h}px`;
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    };
    const tick = () => {
      const cur = heightRef.current;
      const tgt = targetRef.current;
      const next = cur + (tgt - cur) * 0.16;
      if (Math.abs(tgt - next) < 0.4) {
        heightRef.current = tgt;
        apply(tgt);
        return;
      }
      heightRef.current = next;
      apply(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      targetRef.current = y > 8 ? H_DOCK : H_TOP;
      if (progRef.current) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    apply(H_TOP);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function switchLocale(l: Locale) {
    setLocale(l);
    router.refresh();
  }

  const navLink = (compact = false) =>
    NAV.map((n, i) => {
      const active = pathname.startsWith(n.href);
      return (
        <Link
          key={n.href}
          href={n.href}
          className={cn(
            'group relative flex items-baseline gap-2 rounded-md px-3 py-2 font-semibold transition-colors',
            compact ? 'px-2.5 py-1.5 text-[13px]' : 'text-sm',
            active ? 'text-[#001B52]' : 'text-slate-600 hover:bg-slate-100 hover:text-[#001B52]',
          )}
        >
          <span className={cn('font-mono font-bold', compact ? 'text-[9px] text-slate-400 group-hover:text-[#8A5A00]' : 'text-[10px] text-slate-400 group-hover:text-[#8A5A00]')}>
            {String(i + 1).padStart(2, '0')}
          </span>
          {tr(n.key, locale)}
          {active && (
            <motion.span
              layoutId="hdr-nav-underline"
              className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-[#DC8E06]"
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </Link>
      );
    });

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        <div
          ref={barRef}
          className={cn(
            'relative border-b border-slate-200 bg-white/95 backdrop-blur-md',
            scrolled && 'shadow-[0_10px_30px_-14px_rgba(15,23,42,0.35)]',
          )}
          style={{ height: H_TOP }}
        >
          <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 lg:px-10">
            <Link href="/" className="flex w-fit shrink-0 items-center gap-3" aria-label={BRAND.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-9 w-9 shrink-0 rounded-md object-contain" />
              <span className="hidden leading-none md:block">
                <span className="block font-heading text-[15px] font-bold tracking-tight text-[#001B52]">{BRAND.name}</span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A5A00]">Learn · Trade · Earn</span>
              </span>
            </Link>

            <nav className="hidden items-center justify-center lg:flex" aria-label="Main">
              {navLink()}
            </nav>

            <div className="flex items-center justify-end gap-2">
              <LangSwitch locale={locale} switchLocale={switchLocale} />
              <Link
                href="/login"
                className="hidden rounded-md px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-[#001B52] lg:block"
              >
                {tr('pub.log_in', locale)}
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-[#DC8E06] px-3.5 text-[13px] font-bold text-navy transition-colors hover:bg-[#b87705] sm:px-4 sm:text-sm"
              >
                {tr('pub.get_started', locale)}
              </Link>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
                aria-label={open ? tr('menu.close', locale) : tr('menu.open', locale)}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="h-5 w-5" weight="bold" /> : <List className="h-5 w-5" weight="bold" />}
              </button>
            </div>
          </div>

          {/* 2px gold scroll-progress line on the bottom edge */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-200/50" aria-hidden>
            <div ref={progRef} className="h-full w-full origin-left bg-[#DC8E06]" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu — light index style */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#F7F9FC] text-[#001B52] lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/emblem.png" alt="" className="h-8 w-8 rounded-md object-contain" />
                <span className="font-heading text-[15px] font-bold">{BRAND.name}</span>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
                aria-label={tr('menu.close', locale)}
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" weight="bold" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              {NAV.map((n, i) => (
                <motion.div
                  key={n.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={n.href}
                    className="group flex items-baseline gap-4 border-b border-slate-200 px-3 py-5"
                  >
                    <span className="font-mono text-xs font-bold text-[#8A5A00]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-heading text-2xl font-bold text-[#001B52]/90 transition-colors group-hover:text-[#8A5A00]">
                      {tr(n.key, locale)}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="space-y-3 border-t border-slate-200 p-5">
              <div className="flex rounded-md border border-slate-300 p-1" role="group" aria-label="Language">
                {(['en', 'so'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLocale(l)}
                    className={cn(
                      'flex-1 rounded py-2 text-xs font-bold uppercase transition-colors',
                      locale === l ? 'bg-[#DC8E06] text-navy' : 'text-slate-600',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="flex h-12 flex-1 items-center justify-center rounded-md border border-slate-300 text-sm font-bold text-[#001B52]"
                >
                  {tr('pub.log_in', locale)}
                </Link>
                <Link
                  href="/register"
                  className="flex h-12 flex-1 items-center justify-center rounded-md bg-[#DC8E06] text-sm font-bold text-navy"
                >
                  {tr('pub.get_started', locale)}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
