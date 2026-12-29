'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { tr, readLocale, type Locale } from '@/lib/i18n';

const KEY = 'sth_theme';

export function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = stored ? stored === 'dark' : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  function toggle() {
    setDark((d) => {
      const next = !d;
      localStorage.setItem(KEY, next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }

  return { dark, toggle };
}

export function ThemeToggle({ locale }: { locale: Locale }) {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={tr('theme.toggle', locale)}
      title={tr('theme.toggle', locale)}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-input bg-card text-foreground transition-colors hover:bg-accent"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
