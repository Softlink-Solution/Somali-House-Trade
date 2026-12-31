'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { List, MagnifyingGlass, X } from '@phosphor-icons/react';
import { tr, setLocale, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/courses', key: 'pub.nav_courses' },
  { href: '/teachers', key: 'pub.nav_teachers' },
  { href: '/about', key: 'pub.nav_about' },
  { href: '/contact', key: 'pub.nav_contact' },
];

/**
 * Terminal header: full-width bar with numbered links.
 * After scrolling it collapses into a small floating dock.
 */
export function PublicHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function switchLocale(l: Locale) {
    setLocale(l);
    router.refresh();
  }

  const mono = 'font-mono tracking-tight';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        {/* full-width terminal bar */}
        <div
          className={cn(
            'border-b border-white/10 bg-navy/90 backdrop-blur-md transition-all duration-500',
            docked ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100',
          )}
        >
          <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={BRAND.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-9 w-9 rounded-md object-contain" />
              <span className="hidden leading-none sm:block">
                <span className="block font-heading text-[15px] font-bold tracking-tight text-white">{BRAND.name}</span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Learn · Trade · Earn</span>
              </span>
            </Link>

            <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
              {NAV.map((n, i) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    'group flex items-baseline gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-colors',
                    pathname.startsWith(n.href) && n.href !== '/'
                      ? 'text-gold'
                      : 'text-white/70 hover:bg-white/5 hover:text-white',
                  )}
                >
                  <span className={cn(mono, 'text-[10px] font-bold text-white/35 group-hover:text-gold/70')}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {tr(n.key, locale)}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
                className="hidden h-9 items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white/60 transition-colors hover:border-gold/50 hover:text-white md:flex"
                aria-label={tr('pub.search_placeholder', locale)}
              >
                <MagnifyingGlass className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">{tr('pub.search_placeholder', locale)}</span>
                <kbd className="rounded border border-white/15 px-1 font-mono text-[10px]">⌘K</kbd>
              </button>

              <div className="hidden items-center rounded-md border border-white/15 p-0.5 sm:flex" role="group" aria-label="Language">
                {(['en', 'so'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLocale(l)}
                    className={cn(
                      'rounded px-2 py-1 text-[11px] font-bold uppercase transition-colors',
                      locale === l ? 'bg-gold text-navy' : 'text-white/60 hover:text-white',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <Link
                href="/login"
                className="hidden rounded-md px-3 py-2 text-sm font-semibold text-white/70 transition-colors hover:text-white lg:block"
              >
                {tr('pub.log_in', locale)}
              </Link>
              <Link
                href="/register"
                className="hidden h-9 items-center rounded-md bg-gold px-4 text-sm font-bold text-navy transition-colors hover:bg-gold/90 sm:inline-flex"
              >
                {tr('pub.get_started', locale)}
              </Link>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 lg:hidden"
                aria-label={open ? tr('menu.close', locale) : tr('menu.open', locale)}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="h-5 w-5" weight="bold" /> : <List className="h-5 w-5" weight="bold" />}
              </button>
            </div>
          </div>
        </div>

        {/* floating dock after scroll */}
        <AnimatePresence>
          {docked && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-3 flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-1 rounded-full border border-white/15 bg-navy/85 px-2 py-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            >
              <Link href="/" className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3" aria-label={BRAND.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/emblem.png" alt="" className="h-7 w-7 rounded-md object-contain" />
              </Link>
              <nav className="hidden items-center gap-0.5 md:flex" aria-label="Dock">
                {NAV.map((n, i) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={cn(
                      'flex items-baseline gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors',
                      pathname.startsWith(n.href) && n.href !== '/'
                        ? 'bg-gold/15 text-gold'
                        : 'text-white/65 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <span className="font-mono text-[9px] font-bold text-white/35">{String(i + 1).padStart(2, '0')}</span>
                    {tr(n.key, locale)}
                  </Link>
                ))}
              </nav>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={tr('pub.search_placeholder', locale)}
              >
                <MagnifyingGlass className="h-4 w-4" />
              </button>
              <div className="hidden items-center rounded-full border border-white/15 p-0.5 sm:flex" role="group" aria-label="Language">
                {(['en', 'so'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLocale(l)}
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition-colors',
                      locale === l ? 'bg-gold text-navy' : 'text-white/60 hover:text-white',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <Link
                href="/register"
                className="ml-1 hidden h-8 items-center rounded-full bg-gold px-3.5 text-xs font-bold text-navy transition-colors hover:bg-gold/90 sm:inline-flex"
              >
                {tr('pub.get_started', locale)}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Full-screen mobile menu — terminal index style */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-navy text-white lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/emblem.png" alt="" className="h-8 w-8 rounded-md object-contain" />
                <span className="font-heading text-[15px] font-bold">{BRAND.name}</span>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-md text-white/70 hover:bg-white/10"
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
                    className="group flex items-baseline gap-4 border-b border-white/10 px-3 py-5"
                  >
                    <span className="font-mono text-xs font-bold text-gold/70">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-heading text-2xl font-bold text-white/90 transition-colors group-hover:text-gold">
                      {tr(n.key, locale)}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="space-y-3 border-t border-white/10 p-5">
              <div className="flex rounded-md border border-white/20 p-1" role="group" aria-label="Language">
                {(['en', 'so'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLocale(l)}
                    className={cn(
                      'flex-1 rounded py-2 text-xs font-bold uppercase transition-colors',
                      locale === l ? 'bg-gold text-navy' : 'text-white/70',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="flex h-12 flex-1 items-center justify-center rounded-md border border-white/30 text-sm font-bold text-white"
                >
                  {tr('pub.log_in', locale)}
                </Link>
                <Link
                  href="/register"
                  className="flex h-12 flex-1 items-center justify-center rounded-md bg-gold text-sm font-bold text-navy"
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
