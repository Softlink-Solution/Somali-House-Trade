'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Play, Trash2, Bookmark } from 'lucide-react';
import { AppShell, useShellUser } from '@/components/app-shell';
import { RoleGrid } from '@/components/role-dashboard';
import { WidgetCard, WidgetEmpty } from '@/components/widgets/widget-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { api, ApiError } from '@/lib/api';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface MetricDef {
  id: string;
  roles: string[];
  dims: string[];
  granularity: string[];
  pending?: boolean;
}

interface ReportColumn {
  key: string;
  label: string;
}

interface ReportResult {
  metric: string;
  pending?: boolean;
  columns: ReportColumn[];
  rows: Record<string, string | number>[];
}

interface SavedReport {
  id: string;
  name: string;
  config: { metric?: string; dimensions?: string[]; granularity?: string; from?: string; to?: string };
  updatedAt: string;
}

const GRAN_LABEL: Record<string, string> = {
  day: 'rpt.gran.day', week: 'rpt.gran.week', month: 'rpt.gran.month', none: 'rpt.gran.none',
};
const ALLOWED_ROLES = ['SUPER_ADMIN', 'ADMIN', 'FINANCE'];

function dimLabel(locale: Locale, dim: string) {
  const key = `rpt.d.${dim}`;
  const v = tr(key, locale);
  return v === key ? dim : v;
}

function metricLabel(locale: Locale, id: string) {
  const key = `rpt.m.${id.replace('.', '_')}`;
  const v = tr(key, locale);
  return v === key ? id : v;
}

export default function ReportsPage() {
  const user = useShellUser();
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);

  const [metrics, setMetrics] = useState<MetricDef[]>([]);
  const [metric, setMetric] = useState('');
  const [dims, setDims] = useState<string[]>([]);
  const [gran, setGran] = useState('month');
  const [from, setFrom] = useState<Date | undefined>(undefined);
  const [to, setTo] = useState<Date | undefined>(undefined);
  const [result, setResult] = useState<ReportResult | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<SavedReport[]>([]);
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const allowed = !user || ALLOWED_ROLES.includes(user.role);
  const def = metrics.find((m) => m.id === metric);

  const loadSaved = useCallback(async () => {
    try {
      const r = await api<{ items: SavedReport[] }>('/reports/saved');
      setSaved(r.items);
    } catch { /* role-gated or offline — list stays empty */ }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    api<{ items: MetricDef[] }>('/reports/metrics')
      .then((r) => {
        setMetrics(r.items);
        if (r.items[0]) {
          setMetric(r.items[0].id);
          setDims([]);
          setGran(r.items[0].granularity.includes('month') ? 'month' : r.items[0].granularity[0]);
        }
      })
      .catch(() => {});
    loadSaved();
  }, [allowed, loadSaved]);

  const run = useCallback(async (cfg?: { metric: string; dimensions: string[]; granularity: string; from?: string; to?: string }) => {
    const m = cfg?.metric ?? metric;
    const d = cfg?.dimensions ?? dims;
    const g = cfg?.granularity ?? gran;
    const f = cfg?.from ?? (from ? from.toISOString().slice(0, 10) : undefined);
    const t = cfg?.to ?? (to ? to.toISOString().slice(0, 10) : undefined);
    if (!m) return;
    setRunning(true);
    setError('');
    try {
      const r = await api<ReportResult>('/reports/run', {
        method: 'POST',
        body: JSON.stringify({ metric: m, dimensions: d, granularity: g, from: f, to: t }),
      });
      setResult(r);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'error');
      setResult(null);
    } finally {
      setRunning(false);
    }
  }, [metric, dims, gran, from, to]);

  const chartData = useMemo(() => {
    if (!result?.rows.length) return [];
    const hasBucket = result.columns.some((c) => c.key === 'bucket');
    if (hasBucket) {
      const sums = new Map<string, number>();
      for (const r of result.rows) {
        const k = String(r.bucket ?? '');
        sums.set(k, (sums.get(k) ?? 0) + Number(r.value));
      }
      return [...sums.entries()].map(([name, value]) => ({ name, value }));
    }
    const dim = result.columns.find((c) => c.key !== 'value')?.key;
    if (!dim) return [];
    const sums = new Map<string, number>();
    for (const r of result.rows) {
      const k = String(r[dim] ?? '');
      sums.set(k, (sums.get(k) ?? 0) + Number(r.value));
    }
    return [...sums.entries()].map(([name, value]) => ({ name, value }));
  }, [result]);

  const exportCsv = () => {
    if (!result?.columns.length || !result.rows.length) return;
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = result.columns.map((c) => esc(dimLabel(locale, c.key))).join(',');
    const body = result.rows.map((r) => result.columns.map((c) => esc(r[c.key])).join(',')).join('\n');
    const blob = new Blob([`${head}\n${body}`], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${metric.replace(/[^a-z0-9]+/gi, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const save = async () => {
    if (!saveName.trim() || !result) return;
    setSaving(true);
    try {
      await api('/reports/saved', {
        method: 'POST',
        body: JSON.stringify({
          name: saveName.trim(),
          config: { metric, dimensions: dims, granularity: gran, from: from?.toISOString().slice(0, 10), to: to?.toISOString().slice(0, 10) },
        }),
      });
      setSaveName('');
      loadSaved();
    } catch { /* surfaced via empty state; keep quiet */ }
    setSaving(false);
  };

  const openSaved = (s: SavedReport) => {
    const c = s.config;
    if (c.metric) setMetric(c.metric);
    if (c.dimensions) setDims(c.dimensions.filter((d) => def?.dims.includes(d) || metrics.find((m) => m.id === c.metric)?.dims.includes(d)));
    if (c.granularity) setGran(c.granularity);
    setFrom(c.from ? new Date(c.from) : undefined);
    setTo(c.to ? new Date(c.to) : undefined);
    if (c.metric) {
      const m = metrics.find((x) => x.id === c.metric);
      void run({ metric: c.metric, dimensions: c.dimensions ?? [], granularity: c.granularity ?? 'month', from: c.from, to: c.to });
      void m;
    }
  };

  const removeSaved = async (id: string) => {
    await api(`/reports/saved/${id}`, { method: 'DELETE' }).catch(() => {});
    loadSaved();
  };

  if (user && !allowed) {
    return (
      <AppShell titleKey="page.reports">
        <WidgetCard><WidgetEmpty /></WidgetCard>
      </AppShell>
    );
  }

  const t = (k: string) => tr(k, locale);

  return (
    <AppShell titleKey="page.reports">
      <RoleGrid>
        {/* Builder */}
        <div className="col-span-12 min-w-0 min-[1280px]:col-span-4">
          <WidgetCard title={t('rpt.metric')} className="h-full">
            <div className="flex flex-1 flex-col gap-3">
              <div>
                <p className="mb-1 text-xs font-medium text-muted">{t('rpt.metric')}</p>
                <Select
                  value={metric}
                  onValueChange={(v) => {
                    setMetric(v);
                    const m = metrics.find((x) => x.id === v);
                    setDims([]);
                    if (m) setGran(m.granularity.includes('month') ? 'month' : m.granularity[0]);
                  }}
                >
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {metrics.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{metricLabel(locale, m.id)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {def && def.dims.length > 0 && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted">{t('rpt.dimensions')}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {def.dims.map((d) => {
                      const on = dims.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDims((cur) => (on ? cur.filter((x) => x !== d) : cur.length < 4 ? [...cur, d] : cur))}
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                            on ? 'border-blue bg-tint-blue text-blue' : 'border-border bg-card text-muted hover:bg-shell',
                          )}
                        >
                          {dimLabel(locale, d)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-1 text-xs font-medium text-muted">{t('rpt.granularity')}</p>
                <Select value={gran} onValueChange={setGran}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(def?.granularity ?? ['day', 'week', 'month', 'none']).map((g) => (
                      <SelectItem key={g} value={g}>{t(GRAN_LABEL[g] ?? g)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="mb-1 text-xs font-medium text-muted">{t('rpt.from')}</p>
                  <DatePicker value={from} onChange={setFrom} />
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-muted">{t('rpt.to')}</p>
                  <DatePicker value={to} onChange={setTo} />
                </div>
              </div>

              <Button onClick={() => run()} disabled={running || !metric} className="h-11">
                <Play className="mr-2 h-4 w-4" />
                {running ? t('rpt.running') : t('rpt.run')}
              </Button>
              {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
          </WidgetCard>
        </div>

        {/* Preview */}
        <div className="col-span-12 min-w-0 min-[1280px]:col-span-8">
          <WidgetCard
            title={t('rpt.preview')}
            className="h-full"
            action={
              result?.rows.length ? (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={exportCsv}>
                    <Download className="mr-1.5 h-3.5 w-3.5" />{t('rpt.export_csv')}
                  </Button>
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      placeholder={t('rpt.name_ph')}
                      className="h-8 w-36 text-xs"
                    />
                    <Button variant="outline" size="sm" onClick={save} disabled={saving || !saveName.trim()}>
                      <Bookmark className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ) : undefined
            }
          >
            {!result ? (
              <WidgetEmpty />
            ) : result.pending ? (
              <WidgetEmpty label={t('rpt.pending')} />
            ) : !result.rows.length ? (
              <WidgetEmpty label={t('rpt.empty')} />
            ) : (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                {chartData.length > 0 && (
                  <div className="h-56 w-full min-[768px]:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F6" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#667085' }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#667085' }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip
                          cursor={{ fill: 'rgba(1,120,215,0.06)' }}
                          contentStyle={{ borderRadius: 10, border: '1px solid #E4E7EC', fontSize: 12 }}
                        />
                        <Bar dataKey="value" fill="#0178D7" radius={[6, 6, 0, 0]} maxBarSize={48} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="max-h-72 flex-1 overflow-auto rounded-[10px] border border-border">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-card">
                      <tr className="border-b border-border text-xs text-muted">
                        {result.columns.map((c) => (
                          <th key={c.key} className="px-3 py-2 font-medium">{dimLabel(locale, c.key)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.slice(0, 200).map((r, i) => (
                        <tr key={i} className="border-b border-border/60 last:border-0 hover:bg-[#F7F8FA]">
                          {result.columns.map((c) => (
                            <td key={c.key} className="num px-3 py-2 text-ink">{String(r[c.key] ?? '')}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </WidgetCard>
        </div>

        {/* Saved reports */}
        {saved.length > 0 && (
          <div className="col-span-12 min-w-0">
            <WidgetCard title={t('rpt.saved')}>
              <div className="flex flex-wrap gap-2">
                {saved.map((s) => (
                  <div key={s.id} className="flex items-center gap-1 rounded-[10px] border border-border bg-shell/50 py-1 pl-3 pr-1">
                    <Badge variant="secondary" className="border-border bg-card text-[11px] text-ink">{s.name}</Badge>
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => openSaved(s)}>
                      {t('rpt.open')}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted hover:text-red-600" onClick={() => removeSaved(s.id)} aria-label={t('rpt.delete')}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </WidgetCard>
          </div>
        )}
      </RoleGrid>
    </AppShell>
  );
}
