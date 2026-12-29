'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LogOut,
  Menu,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, setLocale, LOCALES, type Locale } from '@/lib/i18n';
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
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme-toggle';

export interface NavItem {
  href: string;
  labelKey: string;
  icon: LucideIcon;
}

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

export function AppShell({
  titleKey,
  nav,
  children,
}: {
  titleKey: string;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [locale, setLocaleState] = useState<Locale>('en');
  const [user, setUser] = useState<ShellUser | null>(null);
  const [denied, setDenied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setLocaleState(readLocale());
    api<Me>('/auth/me')
      .then((r) => {
        setUser(r.user);
        const home = roleHome(r.user.role);
        if (pathname !== home && !pathname.startsWith(`${home}/`)) {
          // Role mismatch — send the user to their own area.
          if (pathname.startsWith('/admin') || pathname.startsWith('/finance') ||
              pathname.startsWith('/support') || pathname.startsWith('/teacher') ||
              pathname.startsWith('/learn')) {
            router.replace(home);
          }
        }
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) router.replace('/login');
        else setDenied(true);
      });
  }, [pathname, router]);

  function switchLocale(l: Locale) {
    setLocale(l);
    setLocaleState(l);
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/');
    router.refresh();
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        {denied ? (
          <p className="text-sm text-muted-foreground">{tr('auth.error_generic', locale)}</p>
        ) : (
          <p className="text-sm text-muted-foreground">{tr('common.loading', locale)}</p>
        )}
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="Somali Trade House" className="h-8 w-auto" />
        <button
          className="ml-auto rounded p-1 text-white/70 hover:bg-white/10 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((item) => {
          const Icon = item.icon;
          const isAnchor = item.href.includes('#');
          const active = !isAnchor && pathname === item.href;
          return (
            <Link
              key={item.href + item.labelKey}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-blue text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {tr(item.labelKey, locale)}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3 text-xs text-white/50">
        {tr('app.tagline', locale)}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur">
          <button
            className="rounded-lg p-2 text-foreground hover:bg-accent lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="font-heading text-lg font-bold">{tr(titleKey, locale)}</h1>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            {user.role}
          </Badge>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-lg border border-input p-0.5 text-xs sm:flex">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  onClick={() => switchLocale(l)}
                  className={cn(
                    'rounded px-2 py-1 uppercase',
                    locale === l ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <ThemeToggle locale={locale} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {initials}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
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
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        {/* Footer */}
        <footer className="border-t border-border bg-card px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} {tr('app.name', locale)} — {tr('footer.rights', locale)}
        </footer>
      </div>
    </div>
  );
}
