import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { CircleNotch } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-(--radius-pill) text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-blue text-white shadow-[0_4px_14px_rgba(1,120,215,0.35)] hover:bg-blue/90 hover:shadow-[0_6px_20px_rgba(1,120,215,0.45)]',
        dark: 'bg-navy text-white hover:bg-navy/90',
        secondary: 'bg-shell text-ink hover:bg-border/60',
        outline: 'border border-border bg-card text-ink hover:bg-shell',
        ghost: 'text-muted hover:bg-shell hover:text-ink',
        destructive: 'bg-red text-white hover:bg-red/90',
        gold: 'bg-gold text-navy hover:bg-gold/90',
        link: 'text-blue underline-offset-4 hover:underline rounded-md',
      },
      size: {
        sm: 'h-8 px-3.5 text-xs',
        default: 'h-10 px-5',
        lg: 'h-12 px-7 text-[15px]',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    if (asChild) {
      return (
        <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
          {children}
        </Comp>
      );
    }
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <CircleNotch className="animate-spin" />}
        {children}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
