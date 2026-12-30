'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { tr, readLocale, type Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { USE_SAMPLE_DATA } from '@/lib/sample-data';

export function FadeUp({
  children,
  index,
  className,
  id,
}: {
  children: React.ReactNode;
  index: number;
  className?: string;
  id?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      id={id}
      className={cn('h-full scroll-mt-24', className)}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduce ? 0 : index * 0.04, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

/** One "Sample data" badge for the page header (spec §10). */
export function SampleBadge() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(readLocale()), []);
  if (!USE_SAMPLE_DATA) return null;
  return (
    <Badge variant="secondary" className="border-border bg-shell text-[11px] text-muted">
      {tr('sample.badge', locale)}
    </Badge>
  );
}

/** Shared 12-col dashboard grid (same rhythm as the admin grid). */
export function RoleGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-12 gap-2">{children}</div>;
}

export const KPI_SPAN = 'col-span-12 min-w-0 min-[768px]:col-span-4 min-[1280px]:col-span-3';
export const WIDE = 'col-span-12 min-w-0';
export const HALF = 'col-span-12 min-w-0 min-[768px]:col-span-6';
export const THIRD = 'col-span-12 min-w-0 min-[768px]:col-span-6 min-[1280px]:col-span-4';
