'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from '@/components/ui/command';
import {
  BookOpen, ChalkboardTeacher, Info, EnvelopeSimple, House, ArrowSquareOut, MagnifyingGlass,
} from '@phosphor-icons/react';
import { t, tc, type Locale } from '@/lib/i18n';
import type { Category } from '@/lib/catalog-api';

const PAGES = [
  { href: '/', key: 'nav.home', icon: House },
  { href: '/teachers', key: 'pub.nav_teachers', icon: ChalkboardTeacher },
  { href: '/about', key: 'pub.nav_about', icon: Info },
  { href: '/contact', key: 'pub.nav_contact', icon: EnvelopeSimple },
];

/** Ctrl+K / Cmd+K command palette: search courses + jump to pages/categories. */
export function CommandMenu({ locale, categories }: { locale: Locale; categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function go(href: string) {
    setOpen(false);
    setQ('');
    router.push(href);
  }

  const query = q.trim();

  return (
    <CommandDialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQ(''); }}>
      <CommandInput placeholder={t(locale, 'pub.cmdk_placeholder')} value={q} onValueChange={setQ} />
      <CommandList>
        <CommandEmpty>{t(locale, 'pub.no_results')}</CommandEmpty>
        {query && (
          <CommandGroup>
            <CommandItem onSelect={() => go(`/courses?q=${encodeURIComponent(query)}`)}>
              <MagnifyingGlass className="h-4 w-4" />
              {t(locale, 'pub.search_placeholder')}: “{query}”
            </CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading={t(locale, 'pub.cmdk_pages')}>
          {PAGES.map((p) => (
            <CommandItem key={p.href} onSelect={() => go(p.href)}>
              <p.icon className="h-4 w-4" />
              {t(locale, p.key)}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => go('/courses')}>
            <BookOpen className="h-4 w-4" />
            {t(locale, 'pub.nav_courses')}
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading={t(locale, 'pub.cmdk_courses')}>
          {categories.map((c) => (
            <CommandItem key={c.slug} onSelect={() => go(`/courses?category=${c.slug}`)}>
              <ArrowSquareOut className="h-4 w-4" />
              <span className="flex-1 truncate">{c.name}</span>
              <span className="text-xs text-muted">{tc(locale, 'pub.courses_count', c.courseCount)}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted">
        <span>{t(locale, 'pub.search_placeholder')}</span>
        <kbd className="rounded-md border border-border bg-shell px-1.5 py-0.5 font-sans text-[10px] font-bold">Ctrl K</kbd>
      </div>
    </CommandDialog>
  );
}
