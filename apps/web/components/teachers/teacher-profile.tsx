'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

import {
  ArrowRight, BookOpen, Clock, Copy, FunnelSimple, GraduationCap,
  GridFour, Rows, ShareNetwork, Users,
} from '@phosphor-icons/react';
import { t, tc, type Locale } from '@/lib/i18n';
import { getMyCourses } from '@/lib/learn-api';
import { formatPrice } from '@/lib/format-price';
import { ShowMore } from '@/components/public/show-more';
import { TeacherCourseCard, fmtDuration, type CourseEnrollment, type TeacherCourseEntry } from './teacher-course-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter,
} from '@/components/ui/drawer';
import { cn } from '@/lib/utils';

type TeacherInfo = {
  id: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

type Filters = { q?: string; category?: string; level?: string; sort?: string; view?: string };

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
const LEVEL_RANK: Record<string, number> = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
const SORTS = ['level', 'newest', 'price_asc', 'price_desc'] as const;
const sortKey = (s?: string) => (SORTS.includes(s as (typeof SORTS)[number]) ? s! : 'level');

function str(v: string | string[] | undefined): string | undefined {
  return typeof v === 'string' && v !== '' ? v : undefined;
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
        active ? 'border-gold bg-gold/15 text-gold' : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof BookOpen; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
      <p className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
        <Icon className="h-3 w-3" weight="duotone" /> {label}
      </p>
      <p className="mt-1 font-heading text-lg font-extrabold tabular-nums text-white">{value}</p>
    </div>
  );
}

export function TeacherProfile({
  locale,
  teacher,
  courses,
  initial,
}: {
  locale: Locale;
  teacher: TeacherInfo;
  courses: TeacherCourseEntry[];
  initial: Filters;
}) {
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  const [filters, setFilters] = useState<Filters>({
    q: str(initial.q),
    category: str(initial.category),
    level: str(initial.level),
    sort: str(initial.sort),
    view: str(initial.view),
  });
  const [enrollments, setEnrollments] = useState<Map<string, CourseEnrollment>>(new Map());
  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [q, setQ] = useState(filters.q ?? '');
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Enrollment/progress — anonymous visitors get an empty map.
  useEffect(() => {
    let alive = true;
    getMyCourses()
      .then((list) => {
        if (!alive) return;
        setEnrollments(new Map(list.map((c) => [c.course.slug, { pct: c.progress.pct, status: c.status }])));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // Keep the URL in sync without a server round-trip.
  useEffect(() => {
    const qs = new URLSearchParams();
    if (filters.q) qs.set('q', filters.q);
    if (filters.category) qs.set('category', filters.category);
    if (filters.level) qs.set('level', filters.level);
    if (filters.sort && filters.sort !== 'level') qs.set('sort', filters.sort);
    if (filters.view === 'list') qs.set('view', 'list');
    const s = qs.toString();
    window.history.replaceState(null, '', s ? `${pathname}?${s}` : pathname);
  }, [filters, pathname]);

  const categories = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    for (const e of courses) {
      const cur = map.get(e.course.category.slug);
      if (cur) cur.count += 1;
      else map.set(e.course.category.slug, { slug: e.course.category.slug, name: e.course.category.name, count: 1 });
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [courses]);

  const stats = useMemo(() => {
    const lessons = courses.reduce((s, e) => s + e.lessonCount, 0);
    const secs = courses.reduce((s, e) => s + e.durationSec, 0);
    return {
      courses: courses.length,
      categories: categories.length,
      lessons,
      duration: fmtDuration(secs) ?? '—',
    };
  }, [courses, categories]);

  const beginner = useMemo(
    () => courses.find((e) => e.course.level === 'BEGINNER') ?? null,
    [courses],
  );

  const filtered = useMemo(() => {
    const needle = filters.q?.trim().toLowerCase();
    let list = courses.filter((e) => {
      const c = e.course;
      if (filters.category && c.category.slug !== filters.category) return false;
      if (filters.level && c.level !== filters.level) return false;
      if (needle) {
        const hay = `${c.title} ${c.summary ?? ''} ${c.category.name}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    const sort = sortKey(filters.sort);
    list = [...list].sort((a, b) => {
      if (sort === 'level') return (LEVEL_RANK[a.course.level] ?? 9) - (LEVEL_RANK[b.course.level] ?? 9);
      if (sort === 'price_asc') return a.course.priceCents - b.course.priceCents;
      if (sort === 'price_desc') return b.course.priceCents - a.course.priceCents;
      if (sort === 'newest') return (b.course.publishedAt ?? '').localeCompare(a.course.publishedAt ?? '');
      return 0;
    });
    return list;
  }, [courses, filters]);

  const view: 'grid' | 'list' = filters.view === 'list' ? 'list' : 'grid';
  const hasFilters = Boolean(filters.q || filters.category || filters.level);

  function update(o: Partial<Filters>) {
    setFilters((f) => ({ ...f, ...o }));
  }

  function onSearch(v: string) {
    setQ(v);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => update({ q: v.trim() || undefined }), 300);
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/teachers/${teacher.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  };

  const categoryTabs = (
    <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        type="button"
        onClick={() => update({ category: undefined })}
        className={cn(
          'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
          !filters.category ? 'border-navy bg-navy text-white' : 'border-border bg-card text-muted hover:border-muted-foreground/40 hover:text-ink',
        )}
      >
        {t(locale, 'pub.all_categories')}
        <span className={cn('rounded-full px-1.5 text-[10px]', !filters.category ? 'bg-white/20' : 'bg-shell')}>{courses.length}</span>
      </button>
      {categories.map((c) => (
        <button
          key={c.slug}
          type="button"
          onClick={() => update({ category: filters.category === c.slug ? undefined : c.slug })}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
            filters.category === c.slug ? 'border-navy bg-navy text-white' : 'border-border bg-card text-muted hover:border-muted-foreground/40 hover:text-ink',
          )}
        >
          {c.name}
          <span className={cn('rounded-full px-1.5 text-[10px]', filters.category === c.slug ? 'bg-white/20' : 'bg-shell')}>{c.count}</span>
        </button>
      ))}
    </div>
  );

  const levelSelect = (
    <Select value={filters.level ?? 'all'} onValueChange={(v) => update({ level: v === 'all' ? undefined : v })}>
      <SelectTrigger className="h-9 w-auto min-w-[7.5rem] text-xs"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t(locale, 'pub.all_levels')}</SelectItem>
        {LEVELS.map((l) => <SelectItem key={l} value={l}>{t(locale, `pub.level_${l}`)}</SelectItem>)}
      </SelectContent>
    </Select>
  );

  const sortSelect = (
    <Select value={sortKey(filters.sort)} onValueChange={(v) => update({ sort: v })}>
      <SelectTrigger className="h-9 w-auto min-w-[9rem] text-xs"><SelectValue /></SelectTrigger>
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
          onClick={() => update({ view: v === 'grid' ? undefined : 'list' })}
          aria-label={label}
          title={label}
          className={cn('flex h-8 w-8 items-center justify-center rounded-md transition-colors', view === v ? 'bg-navy text-white' : 'text-muted hover:bg-shell')}
        >
          <Icon className="h-4 w-4" weight={view === v ? 'fill' : 'regular'} />
        </button>
      ))}
    </div>
  );

  const panelStats = (
    <div className="mt-5 grid grid-cols-2 gap-2.5">
      <Stat icon={GraduationCap} value={String(stats.courses)} label={t(locale, 'pub.t_stat_courses')} />
      <Stat icon={Users} value={String(stats.categories)} label={t(locale, 'pub.t_stat_categories')} />
      <Stat icon={BookOpen} value={stats.lessons > 0 ? String(stats.lessons) : '—'} label={t(locale, 'pub.t_stat_lessons')} />
      <Stat icon={Clock} value={stats.duration} label={t(locale, 'pub.t_stat_duration')} />
    </div>
  );

  const topicChips = categories.length > 1 && (
    <div className="mt-6">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
        {t(locale, 'pub.topics_taught')}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <Chip key={c.slug} active={filters.category === c.slug} onClick={() => update({ category: filters.category === c.slug ? undefined : c.slug })}>
            {c.name} · {c.count}
          </Chip>
        ))}
      </div>
    </div>
  );

  const panelActions = (
    <div className="mt-6 space-y-2.5">
      {beginner && (
        <Link
          href={`/courses/${beginner.course.slug}`}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-gold text-sm font-bold text-navy transition-colors hover:bg-gold/90"
        >
          {t(locale, 'pub.start_beginner')}
          <ArrowRight className="h-4 w-4" weight="bold" />
        </Link>
      )}
      <button
        type="button"
        onClick={share}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/20 text-sm font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white"
      >
        {copied ? <Copy className="h-4 w-4 text-gold" weight="bold" /> : <ShareNetwork className="h-4 w-4" weight="duotone" />}
        {copied ? t(locale, 'pub.link_copied') : t(locale, 'pub.share_profile')}
      </button>
    </div>
  );

  const avatar = (
    <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 font-heading text-3xl font-bold text-gold">
      {teacher.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={teacher.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        teacher.name.charAt(0)
      )}
    </span>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 min-[768px]:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
        {/* ── Left: teacher panel (desktop) ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+24px)] max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-2xl bg-navy p-6 text-white shadow-[0_20px_50px_rgba(0,28,83,0.25)]">
            <div className="flex items-center gap-4">
              {avatar}
              <div className="min-w-0">
                <h1 className="font-heading text-xl font-extrabold leading-tight tracking-tight">{teacher.name}</h1>
                {teacher.headline && (
                  <p className="mt-1 text-[13px] font-medium leading-snug text-gold/90">{teacher.headline}</p>
                )}
              </div>
            </div>
            {panelStats}
            {teacher.bio && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">{t(locale, 'pub.about')}</p>
                <div className="mt-2 text-[13px] leading-relaxed text-white/70 [&_button]:text-gold [&_button]:hover:text-gold/80">
                  <ShowMore locale={locale} lines={5}>{teacher.bio}</ShowMore>
                </div>
              </div>
            )}
            {topicChips}
            {panelActions}
          </div>
        </aside>

        {/* ── Right: courses ── */}
        <div className="min-w-0">
          {/* compact profile (mobile/tablet) */}
          <div className="rounded-2xl bg-navy p-5 text-white lg:hidden">
            <div className="flex items-center gap-4">
              <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 font-heading text-2xl font-bold text-gold">
                {teacher.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={teacher.avatarUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  teacher.name.charAt(0)
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="font-heading text-lg font-extrabold leading-tight tracking-tight">{teacher.name}</h1>
                {teacher.headline && <p className="mt-0.5 text-xs font-medium text-gold/90">{teacher.headline}</p>}
                <p className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
                  {tc(locale, 'pub.courses_count', stats.courses)} · {tc(locale, 'pub.lessons', stats.lessons)} · {stats.duration}
                </p>
              </div>
            </div>
          </div>

          {/* sticky toolbar */}
          <div className="sticky top-[var(--header-h)] z-30 -mx-4 mt-5 border-b border-border/60 bg-surface/90 px-4 py-3 backdrop-blur-xl min-[768px]:-mx-6 min-[768px]:px-6">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  value={q}
                  onChange={(e) => onSearch(e.target.value)}
                  placeholder={t(locale, 'pub.search_teacher_courses')}
                  aria-label={t(locale, 'pub.search_teacher_courses')}
                  className="h-10 rounded-xl pl-9"
                />
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  <svg viewBox="0 0 256 256" className="h-4 w-4" fill="currentColor"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg>
                </span>
              </div>
              <div className="hidden items-center gap-2 min-[1024px]:flex">
                {levelSelect}
                {sortSelect}
                {viewToggle}
              </div>
              <Button variant="outline" className="h-10 shrink-0 lg:hidden" onClick={() => setSheetOpen(true)}>
                <FunnelSimple className="h-4 w-4" />
                {t(locale, 'pub.filters')}
                {hasFilters && <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue text-[10px] font-bold text-white">•</span>}
              </Button>
            </div>
            <div className="mt-2.5 hidden lg:block">{categoryTabs}</div>
          </div>

          {/* results */}
          <div className="mt-6">
            <p className="text-sm text-muted">{tc(locale, 'pub.results_count', filtered.length)}</p>
            {filtered.length === 0 ? (
              <div className="mt-5 rounded-(--radius-card) border border-dashed border-border bg-card p-12 text-center">
                <p className="text-sm text-muted">{t(locale, 'pub.no_results')}</p>
                <button
                  type="button"
                  onClick={() => { setQ(''); update({ q: undefined, category: undefined, level: undefined }); }}
                  className="mt-3 inline-block text-sm font-semibold text-blue hover:underline"
                >
                  {t(locale, 'pub.clear_filters')}
                </button>
              </div>
            ) : view === 'grid' ? (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                {(() => {
                  const beginnerEntry = beginner && filtered.includes(beginner) ? beginner : null;
                  return filtered.map((e, i) => (
                    <TeacherCourseCard
                      key={e.course.id}
                      entry={e}
                      locale={locale}
                      enrollment={enrollments.get(e.course.slug) ?? null}
                      featured={e === beginnerEntry}
                      index={i}
                      reduceMotion={!!reduceMotion}
                    />
                  ));
                })()}
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {filtered.map((e) => (
                  <ListRow key={e.course.id} entry={e} locale={locale} enrollment={enrollments.get(e.course.slug) ?? null} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* mobile filter sheet */}
      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle>{t(locale, 'pub.filters')}</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_categories')}</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => update({ category: undefined })}
                  className={cn('rounded-lg border px-2.5 py-1.5 text-xs font-semibold', !filters.category ? 'border-blue bg-tint-blue text-blue' : 'border-border text-muted')}
                >
                  {t(locale, 'pub.all_categories')}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => update({ category: filters.category === c.slug ? undefined : c.slug })}
                    className={cn('rounded-lg border px-2.5 py-1.5 text-xs font-semibold', filters.category === c.slug ? 'border-blue bg-tint-blue text-blue' : 'border-border text-muted')}
                  >
                    {c.name} · {c.count}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.all_levels')}</p>
              {levelSelect}
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.sort_label')}</p>
              {sortSelect}
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{t(locale, 'pub.view_grid')}</p>
              {viewToggle}
            </div>
          </div>
          <DrawerFooter>
            <Button variant="outline" className="w-full" onClick={() => setSheetOpen(false)}>
              {t(locale, 'common.close')}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function ListRow({ entry, locale, enrollment }: { entry: TeacherCourseEntry; locale: Locale; enrollment?: CourseEnrollment | null }) {
  const { course } = entry;
  const duration = fmtDuration(entry.durationSec);
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex items-center gap-4 rounded-(--radius-card) border border-border bg-card p-3 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-menu"
    >
      <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-navy sm:w-44">
        {course.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.imageUrl} alt="" className="absolute inset-0 h-full w-full object-contain" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-tint-blue px-2 py-0.5 text-blue">{course.category.name}</span>
          <span className="rounded-full bg-shell px-2 py-0.5 uppercase text-muted">{course.language}</span>
        </div>
        <h3 className="mt-1 truncate font-heading text-[15px] font-bold text-ink group-hover:text-blue">{course.title}</h3>
        <p className="mt-0.5 truncate text-xs text-muted">
          {[
            entry.lessonCount > 0 ? tc(locale, 'pub.lessons', entry.lessonCount) : null,
            duration,
          ].filter(Boolean).join(' · ')}
          {enrollment && <span className="ml-2 font-semibold text-green-text">{enrollment.pct}%</span>}
        </p>
      </div>
      <span className="shrink-0 text-sm font-extrabold text-ink">{formatPrice(course.priceCents, locale)}</span>
    </Link>
  );
}
