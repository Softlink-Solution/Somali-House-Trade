'use client';

import { useState } from 'react';
import { GraduationCap, List, MagnifyingGlass, Globe, User, X, Lifebuoy, Phone } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const NAV = ['Courses', 'Teachers', 'About', 'Contact'];

export function SiteHeaderDemo() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="rounded-(--radius-card) border border-border bg-card/70 p-3 shadow-menu backdrop-blur-xl">
      <div className="flex flex-nowrap items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3">
        {/* emblem + wordmark */}
        <a href="#" onClick={(e) => e.preventDefault()} className="flex min-w-0 shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem.png" alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="hidden min-w-0 leading-tight md:block">
            <span className="block truncate font-heading text-[15px] font-bold text-ink">Somali Trade House</span>
            <span className="block truncate text-[11px] font-medium text-muted">Learn · Trade · Earn</span>
          </span>
        </a>
        {/* nav — desktop only */}
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((l) => (
            <a key={l} href="#" onClick={(e) => e.preventDefault()} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-shell hover:text-ink">{l}</a>
          ))}
        </nav>
        <div className="flex-1" />
        {/* search — wide screens only so the row never wraps */}
        <div className="hidden h-10 w-52 shrink-0 items-center gap-2 rounded-xl border border-border bg-shell/50 px-3.5 text-sm text-muted 2xl:flex">
          <MagnifyingGlass className="h-4 w-4 shrink-0" /> <span className="truncate">Search courses…</span>
        </div>
        <button className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-shell hover:text-ink xl:flex">
          <Globe className="h-4 w-4 text-blue" /> SO
        </button>
        <button className="hidden h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink transition-colors hover:bg-shell lg:flex">
          <User className="h-4 w-4" /> Log in
        </button>
        <button className="hidden h-10 shrink-0 items-center gap-2 rounded-(--radius-pill) bg-blue px-4 text-sm font-bold whitespace-nowrap text-white shadow-[0_4px_14px_rgba(1,120,215,0.35)] transition-all hover:bg-blue/90 sm:flex">
          <GraduationCap className="h-4 w-4" weight="duotone" /> Get started
        </button>
        {/* mobile menu toggle */}
        <button
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink transition-colors hover:bg-shell lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <List className="h-5 w-5" />}
        </button>
      </div>
      {/* collapsed menu */}
      {menuOpen && (
        <nav className="mt-2 flex flex-col gap-1 rounded-2xl border border-border bg-card p-2 lg:hidden" aria-label="Mobile">
          {NAV.map((l) => (
            <a key={l} href="#" onClick={(e) => { e.preventDefault(); setMenuOpen(false); }} className="rounded-xl px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-shell">{l}</a>
          ))}
          <div className="my-1 border-t border-border" />
          <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-shell"><User className="h-4 w-4 text-blue" /> Log in</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-shell"><Globe className="h-4 w-4 text-blue" /> SO / EN</a>
          <a href="#" onClick={(e) => { e.preventDefault(); setMenuOpen(false); }} className="mt-1 flex items-center justify-center gap-2 rounded-(--radius-pill) bg-blue px-4 py-3 text-sm font-bold text-white"><GraduationCap className="h-4 w-4" weight="duotone" /> Get started</a>
        </nav>
      )}
    </div>
  );
}

const TABS = [
  { icon: GraduationCap, label: 'Learn', active: true },
  { icon: MagnifyingGlass, label: 'Explore', active: false },
  { icon: Lifebuoy, label: 'Support', active: false },
  { icon: Phone, label: 'Contact', active: false },
];

export function TabBarDemo() {
  return (
    <div className="mx-auto w-[300px] overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-menu">
      <div className="flex h-10 items-center justify-center">
        <span className="h-1 w-10 rounded-full bg-border" />
      </div>
      <nav className="grid grid-cols-4 border-t border-border bg-card/95 px-2 pb-3 pt-1.5 backdrop-blur" aria-label="Mobile">
        {TABS.map((t) => (
          <a
            key={t.label}
            href="#"
            onClick={(e) => e.preventDefault()}
            className={cn(
              'flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors',
              t.active ? 'text-blue' : 'text-muted',
            )}
          >
            <span className={cn('flex h-8 w-12 items-center justify-center rounded-full', t.active && 'bg-tint-blue')}>
              <t.icon className="h-5 w-5" weight={t.active ? 'duotone' : 'regular'} />
            </span>
            {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
