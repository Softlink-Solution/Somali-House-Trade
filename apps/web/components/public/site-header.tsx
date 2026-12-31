'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CaretDown, List, MagnifyingGlass, X } from '@phosphor-icons/react';
import { tr, setLocale, type Locale } from '@/lib/i18n';
import { BRAND } from '@sth/shared';
import { cn } from '@/lib/utils';

export interface HeaderNavData {
  categories: { slug: string; name: string }[];
  teachers: { id: string; name: string }[];
}

const H_TOP = 72;
const H_DOCK = 56;

function LangSwitch({ locale, switchLocale, dark = true }: { locale: Locale; switchLocale: (l: Locale) => void; dark?: boolean }) {
  return (
    <div
      className={cn(
        'hidden items-center rounded-full border p-0.5 sm:flex',
        dark ? 'border-white/15' : 'border-slate-200',
      )}
      role="group"
      aria-label="Language"
    >
      {(['en', 'so'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchLocale(l)}
          className={cn(
            'rounded-full px-2.5 py-1 text-[11px] font-bold uppercase transition-colors',
            locale === l
              ? 'bg-brand text-white'
              : dark
                ? 'text-mute-dark hover:text-white'
                : 'text-slate-500 hover:text-ink',
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function NavDropdown({
  label,
  items,
  active,
}: {
  label: string;
  items: { href: string; label: string }[];
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
          active ? 'bg-brand-press text-white' : 'text-mute-dark hover:bg-white/5 hover:text-white',
        )}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <CaretDown className={cn('h-3 w-3 transition-transform', open && 'rotate-180')} weight="bold" />
      </button>
      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-50 mt-2 w-56 -translate-x-1/2 overflow-hidden rounded-xl border border-line-dark bg-coal/95 py-2 shadow-panel backdrop-blur"
          >
            {items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className="block px-4 py-2.5 text-sm text-mute-dark transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setOpen(false)}
              >
                {it.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Public header — near-black, flush fixed. Logo left; centred nav
 * (Home, Courses▾, Teachers▾, About, Contact) with red-pill active state;
 * right: EN/SO, round search (→ /courses?q=), Login, red Get Started.
 * 72px → 56px on scroll; exposes --header-h for sticky offsets.
 */
export function PublicHeader({ locale, nav }: { locale: Locale; nav?: HeaderNavData }) {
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

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const courseItems = [
    { href: '/courses', label: tr('pub.all_courses', locale) },
    ...(nav?.categories ?? []).map((c) => ({ href: `/courses?category=${c.slug}`, label: c.name })),
  ];
  const teacherItems = [
    { href: '/teachers', label: tr('pub.all_teachers', locale) },
    ...(nav?.teachers ?? []).map((t) => ({ href: `/teachers/${t.id}`, label: t.name })),
  ];

  const pill = (active: boolean) =>
    cn(
      'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
      active ? 'bg-brand-press text-white' : 'text-mute-dark hover:bg-white/5 hover:text-white',
    );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        <div
          ref={barRef}
          className={cn(
            'relative border-b border-white/10 bg-coal/95 backdrop-blur-md',
            scrolled && 'shadow-[0_10px_30px_-14px_rgba(0,0,0,0.6)]',
          )}
          style={{ height: H_TOP }}
        >
          <div className="relative flex h-full items-center gap-4 px-5 sm:px-8 lg:px-10">
            <Link href="/" className="flex w-fit shrink-0 items-center gap-3" aria-label={BRAND.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/emblem.png" alt="" className="h-9 w-9 shrink-0 rounded-md object-contain" />
              <span className="hidden whitespace-nowrap leading-none md:block">
                <span className="block font-heading text-[15px] font-bold tracking-tight text-white">{BRAND.name}</span>
                <span className="mt-1 block whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-bright">Learn · Trade · Earn</span>
              </span>
            </Link>

            <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 lg:flex" aria-label="Main">
              <Link href="/" className={pill(isActive('/'))}>
                {tr('nav.home', locale)}
              </Link>
              <NavDropdown
                label={tr('pub.nav_courses', locale)}
                items={courseItems}
                active={isActive('/courses')}
              />
              <NavDropdown
                label={tr('pub.nav_teachers', locale)}
                items={teacherItems}
                active={isActive('/teachers')}
              />
              <Link href="/about" className={pill(isActive('/about'))}>
                {tr('pub.nav_about', locale)}
              </Link>
              <Link href="/contact" className={pill(isActive('/contact'))}>
                {tr('pub.nav_contact', locale)}
              </Link>
            </nav>

            <div className="ml-auto flex items-center justify-end gap-2">
              <LangSwitch locale={locale} switchLocale={switchLocale} />
              <Link
                href="/courses?q="
                aria-label={tr('nav.search', locale)}
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-mute-dark transition-colors hover:border-brand-bright/60 hover:text-white lg:flex"
              >
                <MagnifyingGlass className="h-[18px] w-[18px]" weight="bold" />
              </Link>
              <Link
                href="/login"
                className="hidden rounded-full border border-brand-bright/70 px-4 py-2 text-sm font-semibold text-brand-bright transition-colors hover:bg-brand-bright/10 lg:block"
              >
                {tr('pub.log_in', locale)}
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-press px-4 text-[13px] font-bold text-white transition-colors hover:bg-brand-press-hover sm:px-5 sm:text-sm"
              >
                <span className="hidden sm:inline">{tr('pub.get_started', locale)}</span>
                <span className="sm:hidden">{tr('pub.get_started', locale)}</span>
                <ArrowRight className="h-4 w-4" weight="bold" />
              </Link>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/5 lg:hidden"
                aria-label={open ? tr('menu.close', locale) : tr('menu.open', locale)}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="h-5 w-5" weight="bold" /> : <List className="h-5 w-5" weight="bold" />}
              </button>
            </div>
          </div>

          {/* 2px red scroll-progress line on the bottom edge */}
          <div className="absolute inset-x-0 bottom-0 h-[2px]" aria-hidden>
            <div ref={progRef} className="h-full w-full origin-left bg-brand" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu — dark */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-coal text-white lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/emblem.png" alt="" className="h-8 w-8 rounded-md object-contain" />
                <span className="font-heading text-[15px] font-bold">{BRAND.name}</span>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
                aria-label={tr('menu.close', locale)}
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" weight="bold" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              {[
                { href: '/', key: 'nav.home' },
                { href: '/courses', key: 'pub.nav_courses' },
                { href: '/teachers', key: 'pub.nav_teachers' },
                { href: '/about', key: 'pub.nav_about' },
                { href: '/contact', key: 'pub.nav_contact' },
              ].map((n, i) => (
                <motion.div
                  key={n.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={n.href}
                    className={cn(
                      'group flex items-baseline gap-4 border-b border-white/10 px-3 py-5',
                      isActive(n.href) && 'text-brand-bright',
                    )}
                  >
                    <span className="font-mono text-xs font-bold text-brand">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-heading text-2xl font-bold text-white/90 transition-colors group-hover:text-brand-bright">
                      {tr(n.key, locale)}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="space-y-3 border-t border-white/10 p-5">
              <div className="flex rounded-full border border-white/15 p-1" role="group" aria-label="Language">
                {(['en', 'so'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => switchLocale(l)}
                    className={cn(
                      'flex-1 rounded-full py-2 text-xs font-bold uppercase transition-colors',
                      locale === l ? 'bg-brand text-white' : 'text-mute-dark',
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="flex h-12 flex-1 items-center justify-center rounded-full border border-brand-bright/70 text-sm font-bold text-brand-bright"
                >
                  {tr('pub.log_in', locale)}
                </Link>
                <Link
                  href="/register"
                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-press text-sm font-bold text-white"
                >
                  {tr('pub.get_started', locale)}
                  <ArrowRight className="h-4 w-4" weight="bold" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
