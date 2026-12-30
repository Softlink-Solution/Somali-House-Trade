'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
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
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(l: Locale) {
    setLocale(l);
    router.refresh();
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-card/95 backdrop-blur transition-shadow',
        scrolled ? 'border-border shadow-card' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 min-[768px]:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/emblem.png" alt={BRAND.name} className="h-9 w-9 rounded-lg object-contain" />
          <span className="font-heading text-[15px] font-bold text-navy">{BRAND.name}</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 min-[900px]:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                pathname.startsWith(n.href) ? 'bg-shell text-navy' : 'text-muted hover:bg-shell hover:text-ink',
              )}
            >
              {tr(n.key, locale)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-border p-0.5 min-[640px]:flex" role="group" aria-label="Language">
            {(['en', 'so'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => switchLocale(l)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-semibold uppercase transition-colors',
                  locale === l ? 'bg-navy text-white' : 'text-muted hover:bg-shell',
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <Link
            href="/login"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-shell hover:text-ink min-[640px]:block"
          >
            {tr('pub.log_in', locale)}
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-blue px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
          >
            {tr('pub.get_started', locale)}
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-ink hover:bg-shell min-[900px]:hidden"
            aria-label={tr('menu.open', locale)}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-card px-4 py-3 min-[900px]:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-shell"
            >
              {tr(n.key, locale)}
            </Link>
          ))}
          <div className="mt-2 flex items-center gap-2 border-t border-border px-3 pt-3">
            <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Language">
              {(['en', 'so'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold uppercase',
                    locale === l ? 'bg-navy text-white' : 'text-muted',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <Link href="/login" className="ml-auto rounded-lg px-3 py-2 text-sm font-medium text-muted">
              {tr('pub.log_in', locale)}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
