import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-12 w-full rounded-(--radius-input) border border-border bg-card px-4 py-2.5 text-[15px] text-ink shadow-[inset_0_1px_2px_rgba(11,18,32,0.04)] transition-all placeholder:text-muted-foreground/60 hover:border-muted-foreground/40 focus-visible:border-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
