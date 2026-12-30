'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { api } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Row = { id: string; slug: string; title: string; imageUrl: string | null };
type CatRow = { id: string; slug: string; name: string; imageUrl: string | null };

function RowEditor({
  row,
  kind,
  coursePatch,
  onSaved,
}: {
  row: Row | CatRow;
  kind: 'course' | 'category';
  coursePatch: string;
  onSaved: (id: string, imageUrl: string | null) => void;
}) {
  const [value, setValue] = useState(row.imageUrl ?? '');
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  async function save() {
    setState('saving');
    try {
      const imageUrl = value.trim() === '' ? null : value.trim();
      if (kind === 'course') {
        await api(`${coursePatch}/${row.id}/image`, { method: 'PATCH', body: JSON.stringify({ imageUrl }) });
      } else {
        await api(`/admin/categories/${row.id}/image`, { method: 'PATCH', body: JSON.stringify({ imageUrl }) });
      }
      onSaved(row.id, imageUrl);
      setState('saved');
      setTimeout(() => setState('idle'), 2000);
    } catch {
      setState('error');
    }
  }

  const label = 'title' in row ? row.title : row.name;
  return (
    <div className="flex flex-col gap-3 rounded-(--radius-card) border border-border bg-card p-4 shadow-card min-[768px]:flex-row min-[768px]:items-center">
      <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl bg-navy">
        {value.trim() ? (
          <Image src={value.trim()} alt={label} fill sizes="144px" className="object-cover" unoptimized={value.trim().endsWith('.svg')} />
        ) : (
          <span className="flex h-full items-center justify-center text-[10px] font-semibold text-white/50">default</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{label}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{row.slug}</p>
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="/img/course/example.webp"
          className="mt-2 h-9 font-mono text-xs"
          aria-label={tr('imgmgr.path', locale)}
        />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button size="sm" onClick={save} disabled={state === 'saving'}>
          {state === 'saving' ? '…' : tr('imgmgr.save', locale)}
        </Button>
        {state === 'saved' && <span className="text-xs font-semibold text-green-text">{tr('imgmgr.saved', locale)}</span>}
        {state === 'error' && <span className="text-xs font-semibold text-red-text">{tr('imgmgr.error', locale)}</span>}
      </div>
    </div>
  );
}

/** Image replacement UI — teacher mode edits own courses; admin mode edits courses + categories. */
export function ImageManager({ mode }: { mode: 'teacher' | 'admin' }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [courses, setCourses] = useState<Row[]>([]);
  const [categories, setCategories] = useState<CatRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLocale(readLocale());
    (async () => {
      if (mode === 'teacher') {
        setCourses(await api<Row[]>('/teacher/courses'));
      } else {
        const [cs, cats] = await Promise.all([
          api<Row[]>('/admin/courses'),
          api<CatRow[]>('/admin/categories'),
        ]);
        setCourses(cs.map((c) => ({ id: c.id, slug: c.slug, title: c.title, imageUrl: c.imageUrl })));
        setCategories(cats);
      }
      setLoaded(true);
    })();
  }, [mode]);

  if (!loaded) return <p className="text-sm text-muted">…</p>;

  return (
    <div className="space-y-8">
      <p className="max-w-2xl text-sm leading-relaxed text-muted">{tr('imgmgr.hint', locale)}</p>
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold text-ink">{tr('imgmgr.course_images', locale)}</h2>
        <div className="space-y-3">
          {courses.map((c) => (
            <RowEditor
              key={c.id}
              row={c}
              kind="course"
              coursePatch={mode === 'teacher' ? '/teacher/courses' : '/admin/courses'}
              onSaved={(id, imageUrl) =>
                setCourses((rows) => rows.map((r) => (r.id === id ? { ...r, imageUrl } : r)))
              }
            />
          ))}
          {courses.length === 0 && <p className="text-sm text-muted">—</p>}
        </div>
      </section>
      {mode === 'admin' && (
        <section>
          <h2 className="mb-3 font-heading text-lg font-bold text-ink">{tr('imgmgr.category_images', locale)}</h2>
          <div className="space-y-3">
            {categories.map((c) => (
              <RowEditor
                key={c.id}
                row={c}
                kind="category"
                coursePatch="/admin/categories"
                onSaved={(id, imageUrl) =>
                  setCategories((rows) => rows.map((r) => (r.id === id ? { ...r, imageUrl } : r)))
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
