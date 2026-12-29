'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { tr, readLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface DrawerField {
  label: string;
  value: React.ReactNode;
}

/** Right-side detail drawer for table rows (spec §11 additions). */
export function DetailDrawer({
  open,
  title,
  subtitle,
  fields,
  onClose,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  fields: DrawerField[];
  onClose: () => void;
}) {
  const locale = readLocale();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col rounded-l-[20px] border-l border-border bg-card shadow-menu">
        <header className="flex items-start justify-between border-b border-border p-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-[#F7F8FA]"
            aria-label={tr('common.close', locale)}
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <dl className="flex-1 space-y-3 overflow-y-auto p-4">
          {fields.map((f) => (
            <div key={f.label} className="flex items-start justify-between gap-4 border-b border-border/60 pb-2.5 last:border-0">
              <dt className="text-xs text-muted">{f.label}</dt>
              <dd className="text-right text-sm font-medium text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
