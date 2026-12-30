'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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

export function PublicHeader({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  function switchLocale(l: Locale) {
    setLocale(l);
    router.refresh();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/courses?q=${encodeURIComponent(query)}` : '/courses');
    setOpen(false);
  }

  return (
    <>
      <header className="sticky top-3 z-40 px-3 sm:px-5">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 rounded-2xl border border-border/70 bg-card/80 px-3 shadow-menu backdrop-blur-xl sm:px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={BRAND.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem.png" alt="" className="h-10 w-10 shrink-0 rounded-xl object-contain" />
            <span className="hidden min-w-0 leading-tight sm:block">
              <span className="block truncate font-heading text-[15px] font-bold text-ink">{BRAND.name}</span>
              <span className="block truncate text-[11px] font-medium text-muted">Learn · Trade · Earn</span>
            </span>
          </Link>

          <nav className="ml-2 hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  'whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                  pathname.startsWith(n.href) ? 'bg-tint-blue text-blue' : 'text-muted hover:bg-shell hover:text-ink',
                )}
              >
                {tr(n.key, locale)}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* search */}
            <form onSubmit={submitSearch} className="relative hidden md:block">
              <MagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={tr('pub.search_placeholder', locale)}
                aria-label={tr('pub.search_placeholder', locale)}
                className="h-10 w-44 rounded-xl border border-input bg-shell/50 pl-10 pr-3 text-sm text-ink placeholder:text-muted-foreground/60 transition-colors focus:border-blue focus:bg-card focus:outline-none focus:ring-4 focus:ring-blue/15 lg:w-56"
              />
            </form>

            <div className="hidden items-center rounded-xl border border-border p-0.5 sm:flex" role="group" aria-label="Language">
              {(['en', 'so'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase transition-colors',
                    locale === l ? 'bg-navy text-white' : 'text-muted hover:bg-shell',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>

            <Link
              href="/login"
              className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-shell hover:text-ink lg:block"
            >
              {tr('pub.log_in', locale)}
            </Link>
            <Link
              href="/register"
              className="hidden h-10 items-center rounded-(--radius-pill) bg-blue px-4 text-sm font-bold text-white shadow-[0_4px_14px_rgba(1,120,215,0.35)] transition-all hover:bg-blue/90 sm:inline-flex"
            >
              {tr('pub.get_started', locale)}
            </Link>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-shell lg:hidden"
              aria-label={open ? tr('menu.close', locale) : tr('menu.open', locale)}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" weight="bold" /> : <List className="h-5 w-5" weight="bold" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu */}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-navy text-white lg:hidden" role="dialog" aria-modal="true">
          <div className="flex h-16 items-center justify-between px-5">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-9 w-9 rounded-lg bg-white object-contain p-0.5" />
              <span className="font-heading text-[15px] font-bold">{BRAND.name}</span>
            </div>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/10"
              aria-label={tr('menu.close', locale)}
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" weight="bold" />
            </button>
          </div>
          <form onSubmit={submitSearch} className="px-5 pb-4">
            <div className="relative">
              <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={tr('pub.search_placeholder', locale)}
                className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pl-11 pr-4 text-[15px] text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
              />
            </div>
          </form>
          <nav className="flex-1 overflow-y-auto px-3" aria-label="Mobile">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="block rounded-2xl px-4 py-4 font-heading text-xl font-bold text-white/90 transition-colors hover:bg-white/10"
              >
                {tr(n.key, locale)}
              </Link>
            ))}
          </nav>
          <div className="space-y-3 border-t border-white/10 p-5">
            <div className="flex rounded-xl border border-white/20 p-1" role="group" aria-label="Language">
              {(['en', 'so'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm font-bold uppercase transition-colors',
                    locale === l ? 'bg-white text-navy' : 'text-white/70',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <Link
              href="/login"
              className="flex h-12 items-center justify-center rounded-(--radius-pill) border border-white/30 text-sm font-bold text-white"
            >
              {tr('pub.log_in', locale)}
            </Link>
            <Link
              href="/register"
              className="flex h-12 items-center justify-center rounded-(--radius-pill) bg-gold text-sm font-bold text-navy"
            >
              {tr('pub.get_started', locale)}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
