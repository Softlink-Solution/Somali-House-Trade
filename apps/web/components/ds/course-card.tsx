'use client';

import { PlayCircle, Student, Clock, BookOpen, Star } from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const COVERS = [
  'from-[#0178D7] via-[#01579e] to-[#001C53]',
  'from-[#DC8E06] via-[#b45309] to-[#78350f]',
  'from-[#0e7490] via-[#155e75] to-[#001C53]',
  'from-[#7c3aed] via-[#4c1d95] to-[#001C53]',
];

export interface CourseCardProps {
  title: string;
  subtitle: string;
  teacher: string;
  teacherInitials: string;
  level: string;
  lessons: number;
  duration: string;
  price: string;
  cover?: number;
  className?: string;
}

export function CourseCardShowcase({ title, subtitle, teacher, teacherInitials, level, lessons, duration, price, cover = 0, className }: CourseCardProps) {
  return (
    <article className={cn('group flex flex-col overflow-hidden rounded-(--radius-card) border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-menu', className)}>
      <div className={cn('relative flex h-44 items-end overflow-hidden bg-gradient-to-br p-4', COVERS[cover % COVERS.length])}>
        {/* decorative mesh */}
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(70% 90% at 80% 10%, rgba(255,255,255,0.28), transparent 55%), radial-gradient(50% 70% at 10% 90%, rgba(220,142,6,0.35), transparent 60%)' }} />
        {/* trade glyph watermark */}
        <span className="pointer-events-none absolute -right-3 -top-4 font-heading text-[110px] font-black leading-none text-white/10 select-none">ص</span>
        <div className="relative flex w-full items-center justify-between">
          <Badge variant="gold" className="backdrop-blur">{level}</Badge>
          <span className="flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <BookOpen className="h-3.5 w-3.5" weight="duotone" /> {lessons} lessons
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-[17px] font-bold leading-snug text-ink transition-colors group-hover:text-blue">{title}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{subtitle}</p>
        <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-navy text-xs">{teacherInitials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink">{teacher}</p>
            <p className="flex items-center gap-2.5 text-xs text-muted">
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {duration}</span>
              <span className="inline-flex items-center gap-1"><Student className="h-3.5 w-3.5" /> Trade School</span>
            </p>
          </div>
          <span className="flex items-center gap-1 text-sm font-bold text-gold-text"><Star className="h-4 w-4" weight="fill" /> 4.9</span>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="num font-heading text-xl font-bold text-ink">{price}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-blue px-3.5 py-1.5 text-xs font-bold text-blue transition-colors group-hover:bg-blue group-hover:text-white">
            <PlayCircle className="h-4 w-4" weight="fill" /> Preview
          </span>
        </div>
      </div>
    </article>
  );
}
