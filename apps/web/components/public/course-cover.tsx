import Image from 'next/image';
import {
  ChartLineUp, Brain, TrendUp, ChartBar, ShieldCheck, ClipboardText,
  Bank, Monitor, GraduationCap,
} from '@phosphor-icons/react/dist/ssr';
import type { Icon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const ICONS: Record<string, Icon> = {
  'chart-line': ChartLineUp,
  brain: Brain,
  'trend-up': TrendUp,
  'chart-bar': ChartBar,
  shield: ShieldCheck,
  clipboard: ClipboardText,
  bank: Bank,
  monitor: Monitor,
};

const GRADIENTS = [
  'from-[#001C53] via-[#01337a] to-[#0178D7]',
  'from-[#0178D7] via-[#01579e] to-[#001C53]',
  'from-[#0b3d91] via-[#0178D7] to-[#DC8E06]',
  'from-[#012a5c] via-[#0a4d9e] to-[#7cc4ff]',
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Course/category cover — self-hosted artwork when imageUrl is set, branded gradient + icon otherwise. */
export function CourseCover({
  slug,
  icon,
  imageUrl,
  alt = '',
  className,
  iconClassName,
  priority = false,
}: {
  slug: string;
  icon?: string | null;
  imageUrl?: string | null;
  alt?: string;
  className?: string;
  iconClassName?: string;
  priority?: boolean;
}) {
  if (imageUrl) {
    return (
      <div className={cn('relative overflow-hidden bg-navy', className)}>
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          priority={priority}
        />
      </div>
    );
  }
  const IconCmp = (icon && ICONS[icon]) || GraduationCap;
  const gradient = GRADIENTS[hash(slug) % GRADIENTS.length];
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br', gradient, className)}>
      {/* mesh washes */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(60% 80% at 85% 10%, rgba(255,255,255,0.22), transparent 55%), radial-gradient(50% 70% at 10% 90%, rgba(220,142,6,0.35), transparent 60%)',
        }}
      />
      {/* fine grid texture */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      {/* emblem watermark */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/emblem.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute -bottom-6 -right-4 h-32 w-32 object-contain opacity-[0.12] select-none"
      />
      <IconCmp className={cn('relative h-12 w-12 text-white/85', iconClassName)} weight="duotone" />
    </div>
  );
}
