'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import {
  FunnelSimple, GridFour, MagnifyingGlass, Rows, X,
} from '@phosphor-icons/react';
import { t, tc, ti, tr, type Locale } from '@/lib/i18n';
import type { Category, CourseCardData, CourseQuery, Teacher } from '@/lib/catalog-api';
import { formatPrice } from '@/lib/format-price';
import { CourseCard } from './course-card';
import { CourseCover } from './course-cover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';

type Filters = {
  q?: string; category?: string; level?: string; language?: string;
  price?: string; teacher?: string; sort?: string; view?: string; page?: number;
};

function buildHref(f: Filters): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v !== undefined && v !== '' && v !== 'newest' && v !== 'grid') qs.set(k, String(v));
  }
  const s = qs.toString();
  return `/courses${s ? `?${s}` : ''}`;
}

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const SORTS = ['newest', 'popular', 'price_asc', 'price_desc'] as const;

function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{children}</p>;
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
        active ? 'border-blue bg-tint-blue text-blue' : 'border-border bg-card text-muted hover:border-muted-foreground/40 hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

/** Compact list-view row. */
function CourseListRow({ course, locale }: { course: CourseCardData; locale: Locale }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex gap-4 rounded-(--radius-card) border border-border bg-card p-3 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-menu"
    >
      <CourseCover slug={course.slug} icon={course.category.icon} imageUrl={course.imageUrl} alt={ti(locale, 'img.alt_course', { name: course.title })} className="w-36 shrink-0 rounded-xl sm:w-48" iconClassName="h-7 w-7" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-tint-blue px-2 py-0.5 text-blue">{course.category.name}</span>
          <span className="rounded-full bg-shell px-2 py-0.5 uppercase text-muted">{course.language}</span>
          <span className={cn('rounded-full px-2 py-0.5', course.level === 'BEGINNER' ? 'bg-tint-green text-green-text' : course.level === 'ADVANCED' ? 'bg-tint-gold text-gold-text' : 'bg-tint-blue text-blue')}>
            {t(locale, `pub.level_${course.level}`)}
          </span>
        </div>
        <h3 className="mt-1.5 truncate font-heading text-[15px] font-bold text-ink group-hover:text-blue">{course.title}</h3>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-muted">{course.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="truncate text-xs font-semibold text-muted">{course.teacher.name}</span>
          <span className="shrink-0 font-heading text-[15px] font-bold text-navy">{formatPrice(course.priceCents, locale)}</span>
        </div>
      </div>
    </Link>
  );
}

function FilterPanel({
  locale, categories, teachers, filters, update,
}: {
  locale: Locale;
  categories: Category[] | null;
  teachers: Teacher[] | null;
  filters: Filters;
  update: (o: Partial<Filters>) => void;
}) {
  const set = (o: Partial<Filters>) => update({ ...o, page: undefined });
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>{t(locale, 'pub.all_categories')}</FieldLabel>
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => set({ category: undefined })}
            className={cn('block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px]', !filters.category ? 'bg-tint-blue font-semibold text-blue' : 'text-muted hover:bg-shell hover:text-ink')}
          >
            {t(locale, 'pub.all_categories')}
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => set({ category: filters.category === c.slug ? undefined : c.slug })}
              className={cn('flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px]', filters.category === c.slug ? 'bg-tint-blue font-semibold text-blue' : 'text-muted hover:bg-shell hover:text-ink')}
            >
              <span className="truncate">{c.name}</span>
              <span className="ml-2 shrink-0 text-[11px] opacity-70">{c.courseCount}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <FieldLabel>{t(locale, 'pub.all_levels')}</FieldLabel>
        <Select value={filters.level ?? 'all'} onValueChange={(v) => set({ level: v === 'all' ? undefined : v })}>
          <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t(locale, 'pub.all_levels')}</SelectItem>
            {LEVELS.map((l) => <SelectItem key={l} value={l}>{t(locale, `pub.level_${l}`)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <FieldLabel>{t(locale, 'pub.all_languages')}</FieldLabel>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={!filters.language} onClick={() => set({ language: undefined })}>{t(locale, 'pub.all_languages')}</Chip>
          <Chip active={filters.language === 'so'} onClick={() => set({ language: filters.language === 'so' ? undefined : 'so' })}>Soomaali</Chip>
          <Chip active={filters.language === 'en'} onClick={() => set({ language: filters.language === 'en' ? undefined : 'en' })}>English</Chip>
        </div>
      </div>

      <div>
        <FieldLabel>{t(locale, 'pub.all_prices')}</FieldLabel>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={!filters.price} onClick={() => set({ price: undefined })}>{t(locale, 'pub.all_prices')}</Chip>
          <Chip active={filters.price === 'free'} onClick={() => set({ price: filters.price === 'free' ? undefined : 'free' })}>{t(locale, 'pub.price_free')}</Chip>
          <Chip active={filters.price === 'paid'} onClick={() => set({ price: filters.price === 'paid' ? undefined : 'paid' })}>{t(locale, 'pub.price_paid')}</Chip>
        </div>
      </div>

      <div>
        <FieldLabel>{t(locale, 'pub.all_teachers')}</FieldLabel>
        <Select value={filters.teacher ?? 'all'} onValueChange={(v) => set({ teacher: v === 'all' ? undefined : v })}>
          <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t(locale, 'pub.all_teachers')}</SelectItem>
            {(teachers ?? []).map((tch) => <SelectItem key={tch.id} value={tch.id}>{tch.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function CourseBrowser({
  locale, categories, teachers, filters, items, total, page, totalPages,
}: {
  locale: Locale;
  categories: Category[] | null;
  teachers: Teacher[] | null;
  filters: Filters;
  items: CourseCardData[];
  total: number;
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [q, setQ] = useState(filters.q ?? '');
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const view: 'grid' | 'list' = filters.view === 'list' ? 'list' : 'grid';

  // Keep the box in sync when URL changes (back/forward, clear filters).
  useEffect(() => setQ(filters.q ?? ''), [filters.q]);

  function update(o: Partial<Filters>) {
    const next = { ...filters, ...o };
    startTransition(() => router.replace(buildHref(next)));
  }

  function onSearch(v: string) {
    setQ(v);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => update({ q: v.trim() || undefined, page: undefined }), 350);
  }

  const activeChips: { label: string; clear: Partial<Filters> }[] = [];
  if (filters.q) activeChips.push({ label: filters.q, clear: { q: undefined } });
  const cat = (categories ?? []).find((c) => c.slug === filters.category);
  if (cat) activeChips.push({ label: cat.name, clear: { category: undefined } });
  if (filters.level) activeChips.push({ label: t(locale, `pub.level_${filters.level}`), clear: { level: undefined } });
  if (filters.language) activeChips.push({ label: filters.language === 'so' ? 'Soomaali' : 'English', clear: { language: undefined } });
  if (filters.price) activeChips.push({ label: t(locale, filters.price === 'free' ? 'pub.price_free' : 'pub.price_paid'), clear: { price: undefined } });
  const teacher = (teachers ?? []).find((tch) => tch.id === filters.teacher);
  if (teacher) activeChips.push({ label: teacher.name, clear: { teacher: undefined } });

  const hasFilters = activeChips.length > 0;

  const sortSelect = (
    <Select value={filters.sort ?? 'newest'} onValueChange={(v) => update({ sort: v, page: undefined })}>
      <SelectTrigger className="h-9 w-auto min-w-[9.5rem] text-xs"><SelectValue /></SelectTrigger>
      <SelectContent>
        {SORTS.map((s) => <SelectItem key={s} value={s}>{t(locale, `pub.sort_${s}`)}</SelectItem>)}
      </SelectContent>
    </Select>
  );

  const viewToggle = (
    <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
      {([
        { v: 'grid' as const, icon: GridFour, label: t(locale, 'pub.view_grid') },
        { v: 'list' as const, icon: Rows, label: t(locale, 'pub.view_list') },
      ]).map(({ v, icon: Icon, label }) => (
        <button
          key={v}
          type="button"
          onClick={() => update({ view: v })}
          aria-label={label}
          title={label}
          className={cn('flex h-8 w-8 items-center justify-center rounded-md transition-colors', view === v ? 'bg-navy text-white' : 'text-muted hover:bg-shell')}
        >
          <Icon className="h-4 w-4" weight={view === v ? 'fill' : 'regular'} />
        </button>
      ))}
    </div>
  );

  return (
    <div>
      {/* Sticky search + toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 -mx-4 border-b border-border/60 bg-surface/90 px-4 py-3 backdrop-blur-xl min-[768px]:-mx-6 min-[768px]:px-6">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <MagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={t(locale, 'pub.search_placeholder')}
              aria-label={t(locale, 'pub.search_placeholder')}
              className="h-11 rounded-xl pl-10"
              autoFocus={filters.q !== undefined}
            />
          </div>
          <Button variant="outline" className="h-11 shrink-0 min-[1024px]:hidden" onClick={() => setSheetOpen(true)}>
            <FunnelSimple className="h-4 w-4" />
            {t(locale, 'pub.filters')}
            {hasFilters && <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue text-[10px] font-bold text-white">{activeChips.length}</span>}
          </Button>
          <div className="hidden items-center gap-2 min-[1024px]:flex">
            {sortSelect}
            {viewToggle}
          </div>
        </div>
        {/* active filter chips */}
        {hasFilters && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => update({ ...chip.clear, page: undefined })}
                className="inline-flex items-center gap-1 rounded-full border border-blue/30 bg-tint-blue px-2.5 py-1 text-[11px] font-semibold text-blue"
              >
                {chip.label} <X className="h-3 w-3" weight="bold" />
              </button>
            ))}
            <button type="button" onClick={() => update({ q: undefined, category: undefined, level: undefined, language: undefined, price: undefined, teacher: undefined, page: undefined })} className="text-[11px] font-semibold text-muted hover:text-red-text">
              {t(locale, 'pub.clear_filters')}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 min-[1024px]:grid-cols-[250px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden min-[1024px]:block">
          <div className="sticky top-[calc(var(--header-h)+68px)] rounded-(--radius-card) border border-border bg-card p-5 shadow-card">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-semibold text-ink">
              <FunnelSimple className="h-4 w-4 text-blue" /> {t(locale, 'pub.filters')}
            </h2>
            <FilterPanel locale={locale} categories={categories} teachers={teachers} filters={filters} update={update} />
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">{tc(locale, 'pub.results_count', total)}</p>
            <div className="flex items-center gap-2 min-[1024px]:hidden">
              {sortSelect}
              {viewToggle}
            </div>
          </div>

          <div className={cn('mt-5 transition-opacity', pending && 'pointer-events-none opacity-60')} aria-busy={pending}>
            {items.length > 0 ? (
              view === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1280px]:grid-cols-3">
                  {items.map((c) => <CourseCard key={c.id} course={c} locale={locale} />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((c) => <CourseListRow key={c.id} course={c} locale={locale} />)}
                </div>
              )
            ) : (
              <div className="rounded-(--radius-card) border border-dashed border-border bg-card p-12 text-center">
                <p className="text-sm text-muted">{t(locale, 'pub.no_results')}</p>
                <button
                  type="button"
                  onClick={() => update({ q: undefined, category: undefined, level: undefined, language: undefined, price: undefined, teacher: undefined, page: undefined })}
                  className="mt-3 inline-block text-sm font-semibold text-blue hover:underline"
                >
                  {t(locale, 'pub.clear_filters')}
                </button>
              </div>
            )}
          </div>
          {pending && (
            <div className="mt-5 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1280px]:grid-cols-3" aria-hidden>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-(--radius-card) border border-border bg-shell" />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
              {page > 1 ? (
                <Link href={buildHref({ ...filters, page: page - 1 })} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-shell">
                  {t(locale, 'pub.page_prev')}
                </Link>
              ) : (
                <span className="rounded-lg border border-border bg-shell px-4 py-2 text-sm font-medium text-muted/50">{t(locale, 'pub.page_prev')}</span>
              )}
              <span className="px-3 text-sm text-muted">{page} / {totalPages}</span>
              {page < totalPages ? (
                <Link href={buildHref({ ...filters, page: page + 1 })} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-shell">
                  {t(locale, 'pub.page_next')}
                </Link>
              ) : (
                <span className="rounded-lg border border-border bg-shell px-4 py-2 text-sm font-medium text-muted/50">{t(locale, 'pub.page_next')}</span>
              )}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle>{t(locale, 'pub.filters')}</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <FilterPanel locale={locale} categories={categories} teachers={teachers} filters={filters} update={update} />
          </div>
          <DrawerFooter>
            <Button variant="outline" className="w-full" onClick={() => setSheetOpen(false)}>
              {tr('common.close', locale)}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
