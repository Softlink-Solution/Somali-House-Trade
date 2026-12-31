'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileBarChart,
  FileText,
  GraduationCap,
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, setLocale, LOCALES, type Locale } from '@/lib/i18n';
import { NOTIFICATIONS } from '@/lib/sample-data';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled: boolean;
}

interface Me {
  user: ShellUser;
}

const ROLE_HOME: Record<string, string> = {
  SUPER_ADMIN: '/admin',
  ADMIN: '/admin',
  FINANCE: '/finance',
  SUPPORT: '/support',
  TEACHER: '/teacher',
  STUDENT: '/learn',
};

export function roleHome(role: string): string {
  return ROLE_HOME[role] ?? '/dashboard';
}

export type Period = 'month' | 'last' | 'custom';

interface PeriodCtx {
  period: Period;
  setPeriod: (p: Period) => void;
  from: string;
  to: string;
  setRange: (from: string, to: string) => void;
}

const PeriodContext = createContext<PeriodCtx>({
  period: 'month',
  setPeriod: () => {},
  from: '',
  to: '',
  setRange: () => {},
});
export const usePeriod = () => useContext(PeriodContext);

const ShellUserContext = createContext<ShellUser | null>(null);
export const useShellUser = () => useContext(ShellUserContext);

interface NavDef {
  labelKey: string;
  icon: LucideIcon;
  href?: string;
  dot?: string;
  action?: 'notifications' | 'search';
  hint?: string;
}

const DOT = {
  blue: '#0178D7',
  green: '#12B76A',
  gold: '#DC8E06',
  navy: '#001C53',
  red: '#F04438',
  muted: '#667085',
};

function dashItems(home: string, role: string): NavDef[] {
  const all: Record<string, NavDef> = {
    users: { labelKey: 'nav.users', icon: Users, href: `${home}#users`, dot: DOT.blue },
    teachers: { labelKey: 'nav.teachers', icon: GraduationCap, href: `${home}#teachers`, dot: DOT.green },
    finance: { labelKey: 'nav.finance', icon: CreditCard, href: `${home}#finance`, dot: DOT.gold },
    support: { labelKey: 'nav.support', icon: LifeBuoy, href: `${home}#support`, dot: DOT.red },
    content: { labelKey: 'nav.content', icon: FileText, href: `${home}#content`, dot: DOT.navy },
    settings: { labelKey: 'nav.settings', icon: Settings, href: `${home}#settings`, dot: DOT.muted },
  };
  const order: Record<string, (keyof typeof all)[]> = {
    SUPER_ADMIN: ['users', 'teachers', 'finance', 'support', 'content', 'settings'],
    ADMIN: ['users', 'teachers', 'support', 'content', 'settings'], // no finance — no money data
    FINANCE: ['finance', 'settings'],
    SUPPORT: ['support', 'users', 'settings'],
    TEACHER: ['content', 'finance', 'settings'],
    STUDENT: [],
  };
  return (order[role] ?? []).map((k) => all[k]);
}

function mainNav(home: string, role: string): NavDef[] {
  const coursesHref =
    role === 'STUDENT' ? '/learn#catalog' : role === 'TEACHER' ? '/teacher/courses' : '/courses';
  const items: NavDef[] = [
    { labelKey: 'nav.home', icon: Home, href: home },
    { labelKey: 'nav.courses', icon: BookOpen, href: coursesHref },
    { labelKey: 'nav.notifications', icon: Bell, action: 'notifications' },
    { labelKey: 'nav.search', icon: Search, action: 'search', hint: 'Ctrl K' },
  ];
  if (['SUPER_ADMIN', 'ADMIN', 'FINANCE'].includes(role)) {
    items.push({ labelKey: 'nav.report_builder', icon: FileBarChart, href: '/reports' });
  }
  if (['SUPER_ADMIN', 'ADMIN'].includes(role)) {
    items.push({ labelKey: 'wf.review_queue', icon: ClipboardCheck, href: '/admin/review' });
    items.push({ labelKey: 'cert.admin_title', icon: Award, href: '/admin/certificates' });
  }
  return items;
}

/** Exact match incl. hash — only one sidebar item is ever highlighted. */
function isActive(pathname: string, hash: string, href?: string): boolean {
  if (!href) return false;
  const [base, h] = href.split('#');
  const wantHash = h ? `#${h}` : '';
  return pathname === base && hash === wantHash;
}

export function AppShell({
  titleKey,
  headerExtra,
  children,
}: {
  titleKey: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [locale, setLocaleState] = useState<Locale>('en');
  const [user, setUser] = useState<ShellUser | null>(null);
  const [denied, setDenied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hash, setHash] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [period, setPeriod] = useState<Period>('month');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // Collapsed below 1280px; manual toggle only at >=1280px.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1280px)');
    const narrow = window.matchMedia('(max-width: 767px)');
    const apply = () => {
      setCollapsed(!wide.matches);
      setIsMobile(narrow.matches);
    };
    apply();
    wide.addEventListener('change', apply);
    narrow.addEventListener('change', apply);
    return () => {
      wide.removeEventListener('change', apply);
      narrow.removeEventListener('change', apply);
    };
  }, []);

  // Track location.hash for active-state highlighting.
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [pathname]);

  useEffect(() => {
    setLocaleState(readLocale());
    api<Me>('/auth/me')
      .then((r) => {
        setUser(r.user);
        const home = roleHome(r.user.role);
        const allowed = ['/admin', '/finance', '/support', '/teacher', '/learn'];
        const onAllowed = allowed.some((p) => pathname === p || pathname.startsWith(p + '/'));
        const homeBase = home.split('#')[0];
        if (onAllowed && pathname !== homeBase && !pathname.startsWith(homeBase + '/')) {
          router.replace(home);
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace('/login');
        else setDenied(true);
      });
  }, [pathname, router]);

  // Ctrl+K search palette
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifsOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function switchLocale(l: Locale) {
    setLocale(l);
    setLocaleState(l);
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/');
    router.refresh();
  }

  const periodValue = useMemo<PeriodCtx>(
    () => ({
      period,
      setPeriod,
      from,
      to,
      setRange: (f, t) => {
        setFrom(f);
        setTo(t);
      },
    }),
    [period, from, to],
  );

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        {denied ? (
          <p className="text-sm text-muted">{tr('auth.error_generic', locale)}</p>
        ) : (
          <p className="text-sm text-muted">{tr('common.loading', locale)}</p>
        )}
      </div>
    );
  }

  const home = roleHome(user.role);
  const main = mainNav(home, user.role);
  const dash = dashItems(home, user.role);
  const navAll = [...main.filter((n) => n.href), ...dash.filter((n) => n.href)];
  const q = searchQuery.trim().toLowerCase();
  const filteredNav = q
    ? navAll.filter((n) => tr(n.labelKey, locale).toLowerCase().includes(q))
    : navAll;
  const showAddCourse = ['SUPER_ADMIN', 'ADMIN', 'TEACHER'].includes(user.role);
  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  function PeriodControls({ inMenu = false }: { inMenu?: boolean }) {
    return (
      <div className={cn('flex flex-wrap items-center gap-2', inMenu && 'flex-col items-stretch gap-2')}>
        <div className="flex items-center rounded-lg border border-border bg-card p-0.5 text-xs font-medium">
          {(['month', 'last', 'custom'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'rounded-md px-2.5 py-1',
                period === p ? 'bg-navy text-white' : 'text-muted hover:bg-[#F7F8FA]',
              )}
            >
              {tr(`top.${p === 'month' ? 'this_month' : p === 'last' ? 'last_month' : 'custom'}`, locale)}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-md border border-border bg-card px-2 py-1"
            />
            <span>–</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-md border border-border bg-card px-2 py-1"
            />
          </div>
        )}
      </div>
    );
  }

  function NavButton({ item, collapsedMode }: { item: NavDef; collapsedMode: boolean }) {
    const Icon = item.icon;
    const active = isActive(pathname, hash, item.href);
    const label = tr(item.labelKey, locale);
    const cls = cn(
      'relative flex h-9 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
      active ? 'bg-[#F2F4F7] text-navy' : 'text-ink/80 hover:bg-[#F7F8FA]',
      collapsedMode && 'justify-center px-0',
    );
    const inner = (
      <>
        <Icon className="h-4 w-4 shrink-0" style={item.dot ? { color: item.dot } : undefined} />
        {!collapsedMode && <span className="truncate">{label}</span>}
        {!collapsedMode && item.hint && (
          <kbd className="ml-auto rounded border border-border bg-shell px-1.5 py-0.5 text-[10px] text-muted">
            {item.hint}
          </kbd>
        )}
        {collapsedMode && (
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-navy px-2 py-1 text-xs text-white opacity-0 shadow-menu transition-opacity group-hover:opacity-100">
            {label}
          </span>
        )}
      </>
    );
    if (item.href) {
      return (
        <Link href={item.href} className={cn(cls, 'group')} onClick={() => setMobileOpen(false)}>
          {inner}
        </Link>
      );
    }
    return (
      <button
        type="button"
        className={cn(cls, 'group w-full text-left')}
        onClick={() => {
          setMobileOpen(false);
          if (item.action === 'notifications') setNotifsOpen(true);
          if (item.action === 'search') setSearchOpen(true);
        }}
      >
        {inner}
      </button>
    );
  }

  const sidebarBody = (collapsedMode: boolean, isDrawer = false) => (
    <div className="flex h-full flex-col">
      {/* 1. Brand */}
      <div
        className={cn(
          'flex h-14 items-center gap-2 border-b border-border px-3',
          collapsedMode && !isDrawer && 'justify-center px-0',
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/emblem.png" alt="" className="h-8 w-8 shrink-0 rounded-lg" />
        {(!collapsedMode || isDrawer) && (
          <>
            <span className="font-heading text-[15px] font-bold leading-tight text-navy">
              Somali Trade House
            </span>
            {!isDrawer && (
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="ml-auto rounded-md p-1 text-muted hover:bg-[#F7F8FA]"
                aria-label={tr(collapsed ? 'menu.expand' : 'menu.collapse', locale)}
                title={tr(collapsed ? 'menu.expand' : 'menu.collapse', locale)}
              >
                {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
            )}
          </>
        )}
        {isDrawer && (
          <button
            className="ml-auto rounded p-1 text-muted hover:bg-[#F7F8FA]"
            onClick={() => setMobileOpen(false)}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* 2. Main menu */}
      <nav className="space-y-0.5 px-2 pt-3">
        {main.map((item) => (
          <NavButton key={item.labelKey} item={item} collapsedMode={collapsedMode} />
        ))}
      </nav>

      {/* 3. MY DASHBOARD */}
      {dash.length > 0 && (
        <>
          {!collapsedMode && (
            <p className="px-5 pb-1 pt-4 text-xs font-medium tracking-wide text-muted">
              {tr('nav.my_dashboard', locale)}
            </p>
          )}
          {collapsedMode && <div className="mx-3 mt-4 border-t border-border" />}
          <nav className="space-y-0.5 px-2 pt-1">
            {dash.map((item) => (
              <NavButton key={item.labelKey} item={item} collapsedMode={collapsedMode} />
            ))}
          </nav>
        </>
      )}

      {/* 4. Profile */}
      <div className="mt-auto border-t border-border p-2">
        <div className={cn('flex items-center gap-2.5 rounded-lg p-1.5', collapsedMode && 'justify-center')}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
            {initials}
          </div>
          {!collapsedMode && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-md p-1.5 text-muted hover:bg-[#F7F8FA]" aria-label={tr('profile.menu', locale)}>
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>{user.name}</span>
                      <span className="text-xs font-normal text-muted">{user.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push('/dashboard')}>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push('/security')}>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    {tr('nav.security', locale)}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {tr('auth.logout', locale)}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
        {collapsedMode && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="mt-1 flex w-full justify-center rounded-md p-1.5 text-muted hover:bg-[#F7F8FA]">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => router.push('/security')}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                {tr('nav.security', locale)}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                {tr('auth.logout', locale)}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );

  const sidebar = (
    <aside
      className={cn(
        'sticky top-0 z-30 hidden h-dvh shrink-0 self-start border-r border-border bg-card transition-[width] duration-200 min-[768px]:block',
        collapsed ? 'w-[72px]' : 'w-[240px]',
      )}
    >
      {sidebarBody(collapsed)}
    </aside>
  );

  const drawer =
    isMobile &&
    mobileOpen && (
      <div className="fixed inset-0 z-50 min-[768px]:hidden">
        <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
        <aside className="absolute inset-y-0 left-0 w-[280px] rounded-r-[20px] border-r border-border bg-card shadow-menu">
          {sidebarBody(false, true)}
        </aside>
      </div>
    );

  return (
    <ShellUserContext.Provider value={user}>
    <PeriodContext.Provider value={periodValue}>
      <div className="min-h-screen bg-canvas text-ink">
        {drawer}
        <div className="flex min-h-screen w-full gap-2">
          {sidebar}

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {/* Top row — compact single bar */}
            <div className="flex flex-wrap items-center gap-2">
              {isMobile && (
                <button
                  className="rounded-lg p-2 text-ink hover:bg-[#F2F4F7]"
                  onClick={() => setMobileOpen(true)}
                  aria-label={tr('menu.open', locale)}
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}
              <h1 className="font-heading text-lg font-bold min-[768px]:text-xl">{tr(titleKey, locale)}</h1>
              {headerExtra}

              {/* Period control — desktop only; lives in the mobile menu */}
              <div className="hidden min-[768px]:contents">
                <PeriodControls />
              </div>

              {/* Global search field — desktop/tablet */}
              <div className="relative hidden min-[1100px]:block">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder={tr('top.search_placeholder', locale)}
                  className="h-8 w-44 rounded-lg border border-border bg-card pl-8 pr-2 text-sm text-ink outline-none placeholder:text-muted focus:border-blue"
                />
              </div>

              <div className="ml-auto flex items-center gap-2">
                {/* Language switch */}
                <div className="hidden items-center rounded-lg border border-border bg-card p-0.5 text-xs min-[480px]:flex">
                  {LOCALES.map((l) => (
                    <button
                      key={l}
                      onClick={() => switchLocale(l)}
                      className={cn(
                        'rounded-md px-2 py-1 uppercase',
                        locale === l ? 'bg-navy text-white' : 'text-muted hover:bg-[#F7F8FA]',
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>

                {/* Notifications → drawer */}
                <button
                  onClick={() => setNotifsOpen(true)}
                  className="relative rounded-lg border border-border bg-card p-2 text-ink hover:bg-[#F7F8FA]"
                  aria-label={tr('nav.notifications', locale)}
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red" />
                </button>

                {/* Desktop actions */}
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden border-border bg-card text-ink hover:bg-[#F7F8FA] min-[768px]:inline-flex"
                  onClick={() => window.print()}
                >
                  {tr('top.new_report', locale)}
                </Button>
                {showAddCourse && (
                  <Button
                    size="sm"
                    className="hidden rounded-full bg-navy px-4 text-white hover:bg-navy/90 min-[768px]:inline-flex"
                    asChild
                  >
                    <Link href={user.role === 'TEACHER' ? '/teacher#courses' : home}>
                      {tr('top.add_course', locale)}
                    </Link>
                  </Button>
                )}

                {/* Mobile "more" menu */}
                {isMobile && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="rounded-lg border border-border bg-card p-2 text-ink" aria-label={tr('menu.more', locale)}>
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                      <DropdownMenuLabel className="text-xs text-muted">
                        {tr('top.overview', locale)}
                      </DropdownMenuLabel>
                      <div className="px-2 pb-2">
                        <PeriodControls inMenu />
                        {period === 'custom' && (
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-md border border-border bg-card px-2 py-1.5" />
                            <span>–</span>
                            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-md border border-border bg-card px-2 py-1.5" />
                          </div>
                        )}
                      </div>
                      <DropdownMenuSeparator />
                      <div className="flex items-center justify-between px-2 py-1.5">
                        <span className="text-xs text-muted">Language</span>
                        <div className="flex rounded-md border border-border p-0.5 text-xs">
                          {LOCALES.map((l) => (
                            <button
                              key={l}
                              onClick={() => switchLocale(l)}
                              className={cn('rounded px-2 py-0.5 uppercase', locale === l ? 'bg-navy text-white' : 'text-muted')}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => window.print()}>
                        {tr('top.new_report', locale)}
                      </DropdownMenuItem>
                      {showAddCourse && (
                        <DropdownMenuItem onSelect={() => router.push(home)}>
                          {tr('top.add_course', locale)}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>

            {/* Page content */}
            <main className="min-w-0 flex-1 pb-20 min-[768px]:pb-0">{children}</main>
          </div>
        </div>

        {/* Ctrl+K / search palette */}
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 pt-[15vh]" onClick={() => setSearchOpen(false)}>
            <div
              className="w-full max-w-md rounded-xl border border-border bg-card p-2 shadow-menu"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 border-b border-border px-2 pb-2">
                <Search className="h-4 w-4 text-muted" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr('nav.search', locale)}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
              <div className="max-h-72 overflow-y-auto p-1">
                {filteredNav.map((n) => {
                  const Icon = n.icon;
                  return (
                    <Link
                      key={n.labelKey}
                      href={n.href!}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-[#F7F8FA]"
                    >
                      <Icon className="h-4 w-4 text-muted" />
                      {tr(n.labelKey, locale)}
                    </Link>
                  );
                })}
                {filteredNav.length === 0 && (
                  <p className="px-2 py-3 text-sm text-muted">{tr('common.empty', locale)}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Notification drawer */}
        {notifsOpen && (
          <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/30" onClick={() => setNotifsOpen(false)} />
            <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col rounded-l-[20px] border-l border-border bg-card shadow-menu">
              <header className="flex items-center justify-between border-b border-border p-4">
                <h2 className="font-heading text-lg font-bold text-ink">{tr('nav.notifications', locale)}</h2>
                <div className="flex items-center gap-1">
                  <button
                    className="rounded-lg p-1.5 text-muted hover:bg-[#F7F8FA]"
                    aria-label="Mark all read"
                    title="Mark all read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setNotifsOpen(false)}
                    className="rounded-lg p-1.5 text-muted hover:bg-[#F7F8FA]"
                    aria-label={tr('common.close', locale)}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </header>
              <ul className="flex-1 space-y-1 overflow-y-auto p-3">
                {NOTIFICATIONS.length === 0 && (
                  <li className="flex min-h-32 items-center justify-center text-sm text-muted">
                    {tr('common.empty', locale)}
                  </li>
                )}
                {NOTIFICATIONS.map((n) => (
                  <li
                    key={n.id}
                    className={cn(
                      'rounded-xl border p-3',
                      n.unread ? 'border-blue-light bg-tint-blue' : 'border-border bg-shell/50',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue" />}
                      <div className={cn(n.unread ? '' : 'pl-4')}>
                        <p className="text-sm font-semibold text-ink">{tr(n.titleKey, locale)}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">{tr(n.bodyKey, locale)}</p>
                        <p className="mt-1 text-[11px] text-muted">{tr(n.timeKey, locale)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}

        {/* Mobile bottom tab bar */}
        {isMobile && (
          <nav
            className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl min-[768px]:hidden"
            aria-label={tr('nav.home', locale)}
          >
            {[
              { item: main[0] },
              { item: main[1] },
              { item: main[2] },
              { item: main[3] },
            ].map(({ item }) => {
              const Icon = item.icon;
              const active = isActive(pathname, hash, item.href);
              const cls = cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold',
                active ? 'text-blue' : 'text-muted',
              );
              const inner = (
                <>
                  <Icon className={cn('h-5 w-5', active && 'fill-current')} />
                  {tr(item.labelKey, locale)}
                </>
              );
              if (item.href) {
                return (
                  <Link key={item.labelKey} href={item.href} className={cls} onClick={() => setMobileOpen(false)}>
                    {inner}
                  </Link>
                );
              }
              return (
                <button
                  key={item.labelKey}
                  type="button"
                  className={cls}
                  onClick={() => {
                    if (item.action === 'notifications') setNotifsOpen(true);
                    if (item.action === 'search') setSearchOpen(true);
                  }}
                >
                  {inner}
                </button>
              );
            })}
            <button
              type="button"
              className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold text-muted"
              onClick={() => setMobileOpen(true)}
              aria-label={tr('menu.open', locale)}
            >
              <Menu className="h-5 w-5" />
              {tr('menu.more', locale)}
            </button>
          </nav>
        )}
      </div>
    </PeriodContext.Provider>
    </ShellUserContext.Provider>
  );
}
