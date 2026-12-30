import {
  Ship, ShoppingCart, Wallet, Truck, Megaphone, Rocket,
  GraduationCap, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  ship: Ship,
  'shopping-cart': ShoppingCart,
  wallet: Wallet,
  truck: Truck,
  megaphone: Megaphone,
  rocket: Rocket,
};

const GRADIENTS = [
  'from-[#001C53] to-[#01337a]',
  'from-[#0178D7] to-[#01579e]',
  'from-[#0b3d91] to-[#0178D7]',
  'from-[#012a5c] to-[#0a4d9e]',
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Decorative course cover — gradient + category icon until real artwork lands. */
export function CourseCover({
  slug,
  icon,
  className,
  iconClassName,
}: {
  slug: string;
  icon?: string | null;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = (icon && ICONS[icon]) || GraduationCap;
  const gradient = GRADIENTS[hash(slug) % GRADIENTS.length];
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br', gradient, className)}>
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #fff 0%, transparent 40%), radial-gradient(circle at 80% 80%, #DC8E06 0%, transparent 35%)',
        }}
      />
      <Icon className={cn('h-12 w-12 text-white/80', iconClassName)} strokeWidth={1.5} />
    </div>
  );
}
