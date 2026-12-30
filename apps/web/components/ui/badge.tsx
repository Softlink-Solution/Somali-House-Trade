import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-blue/10 text-blue',
        navy: 'border-transparent bg-navy text-white',
        secondary: 'border-transparent bg-shell text-ink',
        gold: 'border-transparent bg-tint-gold text-gold-text',
        green: 'border-transparent bg-tint-green text-green-text',
        red: 'border-transparent bg-red/10 text-red-text',
        outline: 'border-border bg-card text-muted',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
