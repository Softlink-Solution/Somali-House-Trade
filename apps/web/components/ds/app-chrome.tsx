'use client';

import {
  SquaresFour, GraduationCap, Users, ChartLineUp, Wallet, Gear, SignOut,
  CaretLeft, MagnifyingGlass, Bell, Globe,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const NAV = [
  { group: 'Overview', items: [
    { icon: SquaresFour, label: 'Dashboard', active: true },
    { icon: GraduationCap, label: 'Courses', active: false },
    { icon: Users, label: 'Students', active: false },
  ]},
  { group: 'Money', items: [
    { icon: Wallet, label: 'Payments', active: false },
    { icon: ChartLineUp, label: 'Reports', active: false },
  ]},
  { group: 'System', items: [
    { icon: Gear, label: 'Settings', active: false },
  ]},
];

export function SidebarDemo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <aside className={cn('flex h-full flex-col border-r border-border bg-card', collapsed ? 'w-[72px]' : 'w-[248px]')}>
      {/* logo */}
      <div className={cn('flex h-16 items-center gap-3 border-b border-border px-4', collapsed && 'justify-center px-0')}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/emblem.png" alt="" className="h-7 w-7 object-contain" />
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate font-heading text-[15px] font-bold leading-tight text-ink">Somali Trade</p>
            <p className="truncate text-[11px] font-medium text-muted">House · Admin</p>
          </div>
        )}
      </div>

      {/* nav */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV.map((g) => (
          <div key={g.group}>
            {!collapsed && <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-muted/70">{g.group}</p>}
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.label}>
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                      collapsed && 'justify-center px-0',
                      item.active
                        ? 'bg-tint-blue text-blue shadow-[inset_0_0_0_1px_rgba(1,120,215,0.25)]'
                        : 'text-muted hover:bg-shell hover:text-ink',
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" weight={item.active ? 'duotone' : 'regular'} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* footer: collapse + profile */}
      <div className="border-t border-border p-3">
        <button className={cn('mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-shell hover:text-ink', collapsed && 'justify-center px-0')}>
          <CaretLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          {!collapsed && 'Collapse'}
        </button>
        <div className={cn('flex items-center gap-3 rounded-xl bg-shell/70 p-2.5', collapsed && 'justify-center bg-transparent p-0')}>
          <Avatar className="h-9 w-9"><AvatarFallback className="bg-navy text-xs">FA</AvatarFallback></Avatar>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-ink">Fartun Ali</p>
              <p className="truncate text-[11px] text-muted">Super Admin</p>
            </div>
          )}
          {!collapsed && <SignOut className="h-4 w-4 shrink-0 text-muted" />}
        </div>
      </div>
    </aside>
  );
}

export function TopBarDemo() {
  return (
    <header className="flex h-16 items-center gap-3 border-b border-border bg-card/80 px-5 backdrop-blur">
      {/* breadcrumbs */}
      <nav className="hidden items-center gap-1.5 text-sm min-[900px]:flex" aria-label="Breadcrumb">
        <span className="text-muted">Dashboard</span>
        <span className="text-muted/50">/</span>
        <span className="font-semibold text-ink">Overview</span>
      </nav>
      <div className="flex-1" />
      {/* command search */}
      <button className="hidden h-10 w-64 items-center gap-2.5 rounded-xl border border-border bg-shell/60 px-3.5 text-sm text-muted transition-colors hover:border-blue/40 min-[900px]:flex">
        <MagnifyingGlass className="h-4 w-4" />
        <span className="flex-1 text-left">Search or command…</span>
        <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted">⌘K</kbd>
      </button>
      <button className="relative flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-shell hover:text-ink" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red ring-2 ring-card" />
      </button>
      <button className="flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-ink transition-colors hover:bg-shell" aria-label="Language">
        <Globe className="h-4 w-4 text-blue" /> EN
      </button>
      <Avatar className="h-9 w-9 cursor-pointer"><AvatarFallback className="bg-navy text-xs">FA</AvatarFallback></Avatar>
    </header>
  );
}
