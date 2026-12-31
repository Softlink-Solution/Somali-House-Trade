import { cn } from '@/lib/utils';

/**
 * Sweeping section divider — a soft curve with a red edge that transitions
 * between the dark (coal) and light (mist) homepage bands. Render it between
 * sections; `to` is the colour of the section BELOW the divider.
 */
export function SectionDivider({ to, className }: { to: 'light' | 'dark'; className?: string }) {
  const fill = to === 'light' ? '#F6F7FA' : '#05070D';
  const above = to === 'light' ? 'bg-coal' : 'bg-mist';
  return (
    <div className={cn('relative', above, className)} aria-hidden>
      <svg className="block h-11 w-full sm:h-14" viewBox="0 0 1440 72" preserveAspectRatio="none">
        <path d="M0,72 C240,20 480,0 720,12 C960,24 1200,44 1440,30 L1440,72 Z" fill={fill} />
        <path
          d="M0,72 C240,20 480,0 720,12 C960,24 1200,44 1440,30"
          fill="none"
          stroke="#F20D25"
          strokeOpacity="0.5"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
