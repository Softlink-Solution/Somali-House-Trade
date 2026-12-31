'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { List, MagnifyingGlass, X, CaretDown, Command } from '@phosphor-icons/react';
import { tr, setLocale, tc, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { cn } from '@/lib/utils';
import type { Category } from '@/lib/catalog-api';

const NAV = [
  { href: '/courses', key: 'pub.nav_courses', mega: true },
  { href: '/teachers', key: 'pub.nav_teachers' },
  { href: '/about', key: 'pub.nav_about' },
  { href: '/contact', key: 'pub.nav_contact' },
];

/** Homepage section ids for scroll-spy active states. */
const SECTIONS: { id: string; href: string }[] = [
  { id: 'path', href: '/#path' },
  { id: 'categories', href: '/#categories' },
  { id: 'featured', href: '/#featured' },
  { id: 'why', href: '/#why' },
  { id: 'teachers', href: '/#teachers' },
  { id: 'faq', href: '/#faq' },
];

export function PublicHeader({ locale, categories = [] }: { locale: Locale; categories?: Category[] }) {
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // shrink + solidify on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // scroll-spy for homepage sections
  useEffect(() => {
    if (pathname !== '/') {
      setActive('');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  // close mega menu on outside click / escape
  useEffect(() => {
    if (!mega) return;
    const onDown = (e: PointerEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMega(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [mega]);

  function switchLocale(l: Locale) {
    setLocale(l);
    router.refresh();
  }

  const isHome = pathname === '/';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
        <div
          className={cn(
            'mx-auto flex max-w-6xl items-center gap-3 rounded-2xl border px-3 backdrop-blur-xl transition-all duration-300 sm:px-4',
            scrolled
              ? 'h-14 border-border/80 bg-card/90 shadow-menu'
              : 'h-16 border-white/10 bg-navy/55 shadow-[0_8px_30px_rgba(0,28,83,0.35)]',
          )}
        >
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={BRAND.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem.png" alt="" className="h-9 w-9 shrink-0 rounded-xl object-contain" />
            <span className="hidden min-w-0 leading-tight sm:block">
              <span className={cn('block truncate font-heading text-[15px] font-bold', scrolled ? 'text-ink' : 'text-white')}>{BRAND.name}</span>
              <span className={cn('block truncate text-[11px] font-medium', scrolled ? 'text-muted' : 'text-white/60')}>Learn · Trade · Earn</span>
            </span>
          </Link>

          <nav className="ml-3 hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {NAV.map((n) => {
              const isCourses = !!n.mega;
              const isActive =
                (isHome && n.href !== '/courses' && active === `#${n.href.slice(1)}`) ||
                (!isHome && pathname.startsWith(n.href) && n.href !== '/');
              return (
                <div key={n.href} className="relative" ref={isCourses ? megaRef : undefined}>
                  <Link
                    href={n.href}
                    onMouseEnter={() => isCourses && setMega(true)}
                    onFocus={() => isCourses && setMega(true)}
                    className={cn(
                      'flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-tint-blue text-blue'
                        : scrolled
                          ? 'text-muted hover:bg-shell hover:text-ink'
                          : 'text-white/80 hover:bg-white/10 hover:text-white',
                    )}
                    aria-expanded={isCourses ? mega : undefined}
                    aria-haspopup={isCourses ? 'true' : undefined}
                  >
                    {tr(n.key, locale)}
                    {isCourses && <CaretDown className={cn('h-3.5 w-3.5 transition-transform', mega && 'rotate-180')} weight="bold" />}
                  </Link>

                  {/* mega menu */}
                  {isCourses && (
                    <AnimatePresence>
                      {mega && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-0 top-full mt-2 w-[380px] rounded-2xl border border-border bg-card p-2 shadow-menu"
                          onMouseLeave={() => setMega(false)}
                        >
                          <Link
                            href="/courses"
                            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-navy transition-colors hover:bg-shell"
                          >
                            {tr('pub.nav_courses', locale)}
                            <span className="text-xs font-semibold text-muted">{tr('pub.view_all', locale)}</span>
                          </Link>
                          <div className="my-1.5 h-px bg-border" />
                          {categories.map((c) => (
                            <Link
                              key={c.slug}
                              href={`/courses?category=${c.slug}`}
                              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-tint-blue hover:text-blue"
                            >
                              <span className="truncate">{c.name}</span>
                              <span className="ml-3 shrink-0 text-xs font-bold text-muted">{tc(locale, 'pub.courses_count', c.courseCount)}</span>
                            </Link>
                          ))}
                          {categories.length === 0 && (
                            <p className="px-3.5 py-2 text-sm text-muted">{tr('pub.no_results', locale)}</p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* search trigger */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
              className={cn(
                'hidden h-10 items-center gap-2 rounded-xl border px-3 text-sm transition-colors md:flex',
                scrolled
                  ? 'border-border bg-shell/60 text-muted hover:text-ink'
                  : 'border-white/20 bg-white/10 text-white/70 hover:text-white',
              )}
              aria-label={tr('pub.search_placeholder', locale)}
            >
              <MagnifyingGlass className="h-4 w-4" />
              <span className="hidden lg:inline">{tr('pub.search_placeholder', locale)}</span>
              <kbd className={cn('hidden rounded-md px-1.5 py-0.5 text-[10px] font-bold lg:inline', scrolled ? 'border border-border bg-card' : 'border border-white/20 bg-white/10')}>
                Ctrl K
              </kbd>
            </button>

            <div className="hidden items-center rounded-xl border border-border p-0.5 sm:flex" role="group" aria-label="Language">
              {(['en', 'so'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase transition-colors',
                    locale === l
                      ? scrolled ? 'bg-navy text-white' : 'bg-white text-navy'
                      : scrolled ? 'text-muted hover:bg-shell' : 'text-white/60 hover:bg-white/10',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>

            <Link
              href="/login"
              className={cn(
                'hidden rounded-xl px-3 py-2 text-sm font-semibold transition-colors lg:block',
                scrolled ? 'text-muted hover:bg-shell hover:text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white',
              )}
            >
              {tr('pub.log_in', locale)}
            </Link>
            <Link
              href="/register"
              className={cn(
                'hidden h-10 items-center rounded-(--radius-pill) px-4 text-sm font-bold transition-all sm:inline-flex',
                scrolled
                  ? 'bg-blue text-white shadow-[0_4px_14px_rgba(1,120,215,0.35)] hover:bg-blue/90'
                  : 'bg-gold text-navy shadow-[0_4px_14px_rgba(220,142,6,0.4)] hover:bg-gold/90',
              )}
            >
              {tr('pub.get_started', locale)}
            </Link>
            <button
              type="button"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl transition-colors lg:hidden',
                scrolled ? 'text-ink hover:bg-shell' : 'text-white hover:bg-white/10',
              )}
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
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-16 items-center justify-between px-5"
            >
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
            </motion.div>
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem('q') as HTMLInputElement;
                const query = input.value.trim();
                setOpen(false);
                router.push(query ? `/courses?q=${encodeURIComponent(query)}` : '/courses');
              }}
              className="px-5 pb-4"
            >
              <div className="relative">
                <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                <input
                  name="q"
                  placeholder={tr('pub.search_placeholder', locale)}
                  className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pl-11 pr-4 text-[15px] text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                />
              </div>
            </motion.form>
            <nav className="flex-1 overflow-y-auto px-3" aria-label="Mobile">
              {NAV.map((n, i) => (
                <motion.div
                  key={n.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={n.href}
                    className="block rounded-2xl px-4 py-4 font-heading text-xl font-bold text-white/90 transition-colors hover:bg-white/10"
                  >
                    {tr(n.key, locale)}
                  </Link>
                  {n.mega && categories.length > 0 && (
                    <div className="mb-2 ml-4 flex flex-col gap-1 border-l border-white/15 pl-4">
                      {categories.slice(0, 5).map((c) => (
                        <Link
                          key={c.slug}
                          href={`/courses?category=${c.slug}`}
                          className="rounded-xl px-3 py-2 text-sm font-semibold text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          {c.name}
                          <span className="ml-2 text-xs text-white/35">{tc(locale, 'pub.courses_count', c.courseCount)}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </nav>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.3 }}
              className="space-y-3 border-t border-white/10 p-5"
            >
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
