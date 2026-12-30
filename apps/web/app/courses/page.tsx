import Link from 'next/link';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { t, ti, type Locale } from '@/lib/i18n';
import { pageLocale, getCategories, getCourses, getTeachers, type CourseQuery } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CourseCard } from '@/components/public/course-card';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Courses' };

const PAGE_SIZE = 12;

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function hrefWith(params: Record<string, string | undefined>, overrides: Record<string, string | undefined>) {
  const merged = { ...params, ...overrides };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return `/courses${s ? `?${s}` : ''}`;
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const locale = await pageLocale();

  const query: CourseQuery = {
    q: str(sp.q),
    category: str(sp.category),
    level: str(sp.level),
    language: str(sp.language),
    price: str(sp.price),
    teacher: str(sp.teacher),
    sort: str(sp.sort) ?? 'newest',
    page: Math.max(1, Number(str(sp.page)) || 1),
    pageSize: PAGE_SIZE,
  };

  const [categories, teachers, result] = await Promise.all([
    getCategories(),
    getTeachers(),
    getCourses(query),
  ]);

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;
  const page = query.page ?? 1;
  const hasFilters = Boolean(query.q || query.category || query.level || query.language || query.price || query.teacher);

  const current: Record<string, string | undefined> = {
    q: query.q, category: query.category, level: query.level,
    language: query.language, price: query.price, teacher: query.teacher,
    sort: query.sort === 'newest' ? undefined : query.sort,
  };

  const selectCls =
    'w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-blue';

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-10 min-[768px]:px-6">
        <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.courses_title')}</h1>
        <p className="mt-1 text-sm text-muted">{t(locale, 'pub.courses_sub')}</p>

        {/* Search */}
        <form action="/courses" method="get" className="mt-6 flex gap-2">
          {query.category && <input type="hidden" name="category" value={query.category} />}
          {query.level && <input type="hidden" name="level" value={query.level} />}
          {query.language && <input type="hidden" name="language" value={query.language} />}
          {query.price && <input type="hidden" name="price" value={query.price} />}
          {query.teacher && <input type="hidden" name="teacher" value={query.teacher} />}
          {query.sort && query.sort !== 'newest' && <input type="hidden" name="sort" value={query.sort} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              defaultValue={query.q}
              placeholder={t(locale, 'pub.search_placeholder')}
              className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-blue"
            />
          </div>
          <button type="submit" className="rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy/90">
            {t(locale, 'pub.search_placeholder').replace('…', '')}
          </button>
        </form>

        <div className="mt-8 grid grid-cols-1 gap-8 min-[1024px]:grid-cols-[240px_1fr]">
          {/* Filters */}
          <aside>
            <div className="rounded-xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-heading text-sm font-semibold text-ink">
                  <SlidersHorizontal className="h-4 w-4 text-blue" /> {t(locale, 'pub.filters')}
                </h2>
                {hasFilters && (
                  <Link href="/courses" className="flex items-center gap-1 text-xs font-medium text-muted hover:text-red-text">
                    <X className="h-3.5 w-3.5" /> {t(locale, 'pub.clear_filters')}
                  </Link>
                )}
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_categories')}</label>
                  <div className="space-y-1">
                    <FilterLink href={hrefWith(current, { category: undefined, page: undefined })} active={!query.category} label={t(locale, 'pub.all_categories')} />
                    {(categories ?? []).map((c) => (
                      <FilterLink key={c.id} href={hrefWith(current, { category: c.slug, page: undefined })} active={query.category === c.slug} label={c.name} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_levels')}</label>
                  <select
                    className={selectCls}
                    defaultValue={query.level ?? ''}
                    onChange={undefined}
                    form="filters-form"
                    name="level"
                  >
                    <option value="">{t(locale, 'pub.all_levels')}</option>
                    {['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((l) => (
                      <option key={l} value={l}>{t(locale, `pub.level_${l}`)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_languages')}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { v: '', label: t(locale, 'pub.all_languages') },
                      { v: 'so', label: 'Soomaali' },
                      { v: 'en', label: 'English' },
                    ].map((o) => (
                      <Link
                        key={o.v}
                        href={hrefWith(current, { language: o.v || undefined, page: undefined })}
                        className={cn(
                          'rounded-lg border px-2 py-1.5 text-center text-[11px] font-semibold',
                          (query.language ?? '') === o.v ? 'border-blue bg-blue/5 text-blue' : 'border-border text-muted hover:bg-shell',
                        )}
                      >
                        {o.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_prices')}</label>
                  <div className="flex gap-2">
                    {[
                      { v: '', label: t(locale, 'pub.all_prices') },
                      { v: 'free', label: t(locale, 'pub.price_free') },
                      { v: 'paid', label: t(locale, 'pub.price_paid') },
                    ].map((o) => (
                      <Link
                        key={o.v}
                        href={hrefWith(current, { price: o.v || undefined, page: undefined })}
                        className={cn(
                          'flex-1 rounded-lg border px-2 py-2 text-center text-xs font-semibold',
                          (query.price ?? '') === o.v ? 'border-blue bg-blue/5 text-blue' : 'border-border text-muted hover:bg-shell',
                        )}
                      >
                        {o.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_teachers' as string)}</label>
                  <select className={selectCls} form="filters-form" name="teacher" defaultValue={query.teacher ?? ''}>
                    <option value="">{t(locale, 'pub.all_teachers' as string)}</option>
                    {(teachers ?? []).map((tch) => (
                      <option key={tch.id} value={tch.id}>{tch.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            {/* Select filters submit through this shared GET form */}
            <form id="filters-form" method="get" action="/courses" className="mt-3">
              {query.q && <input type="hidden" name="q" value={query.q} />}
              {query.category && <input type="hidden" name="category" value={query.category} />}
              {query.language && <input type="hidden" name="language" value={query.language} />}
              {query.price && <input type="hidden" name="price" value={query.price} />}
              {query.sort && <input type="hidden" name="sort" value={query.sort} />}
              <button type="submit" className="w-full rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy/90">
                {t(locale, 'pub.filters')}
              </button>
            </form>
          </aside>

          {/* Results */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted">
                {result ? ti(locale, 'pub.results_count', { n: String(result.total) }) : ''}
              </p>
              <form method="get" action="/courses" className="flex items-center gap-2">
                {Object.entries(current).filter(([k]) => k !== 'sort').map(([k, v]) =>
                  v ? <input key={k} type="hidden" name={k} value={v} /> : null,
                )}
                <label className="text-xs font-medium text-muted" htmlFor="sort">{t(locale, 'pub.sort_label')}</label>
                <select
                  id="sort"
                  name="sort"
                  defaultValue={query.sort}
                  className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-ink focus-visible:outline-2 focus-visible:outline-blue"
                  onChange={undefined}
                >
                  <option value="newest">{t(locale, 'pub.sort_newest')}</option>
                  <option value="price_asc">{t(locale, 'pub.sort_price_asc')}</option>
                  <option value="price_desc">{t(locale, 'pub.sort_price_desc')}</option>
                  <option value="popular">{t(locale, 'pub.sort_popular')}</option>
                </select>
                <button type="submit" className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white">
                  OK
                </button>
              </form>
            </div>

            {result && result.items.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1280px]:grid-cols-3">
                {result.items.map((c) => (
                  <CourseCard key={c.id} course={c} locale={locale} />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-xl border border-dashed border-border bg-card p-12 text-center">
                <p className="text-sm text-muted">{t(locale, 'pub.no_results')}</p>
                <Link href="/courses" className="mt-3 inline-block text-sm font-semibold text-blue hover:underline">
                  {t(locale, 'pub.clear_filters')}
                </Link>
              </div>
            )}

            {totalPages > 1 && (
              <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
                {page > 1 && (
                  <Link
                    href={hrefWith(current, { page: String(page - 1) })}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-shell"
                  >
                    {t(locale, 'pub.page_prev')}
                  </Link>
                )}
                <span className="px-3 text-sm text-muted">
                  {page} / {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={hrefWith(current, { page: String(page + 1) })}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-ink hover:bg-shell"
                  >
                    {t(locale, 'pub.page_next')}
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'block rounded-lg px-2.5 py-1.5 text-[13px] transition-colors',
        active ? 'bg-blue/10 font-semibold text-blue' : 'text-muted hover:bg-shell hover:text-ink',
      )}
    >
      {label}
    </Link>
  );
}
