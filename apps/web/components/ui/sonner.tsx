'use client';

import { Toaster as Sonner } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-card group-[.toaster]:text-ink group-[.toaster]:border-border group-[.toaster]:shadow-menu group-[.toaster]:rounded-xl',
          description: 'group-[.toast]:text-muted',
          actionButton: 'group-[.toast]:bg-blue group-[.toast]:text-white',
          cancelButton: 'group-[.toast]:bg-shell group-[.toast]:text-ink',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
