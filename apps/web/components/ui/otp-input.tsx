'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  'aria-label'?: string;
}

function OtpInput({ length = 6, value, onChange, disabled, ...props }: OtpInputProps) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? '');

  const setChar = (i: number, ch: string) => {
    const next = chars.slice();
    next[i] = ch.replace(/\D/g, '').slice(-1);
    onChange(next.join(''));
  };

  const focus = (i: number) => refs.current[Math.min(Math.max(i, 0), length - 1)]?.focus();

  return (
    <div className="flex gap-2.5" role="group" aria-label={props['aria-label'] ?? 'One-time code'}>
      {chars.map((ch, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          value={ch}
          aria-label={`Digit ${i + 1} of ${length}`}
          onChange={(e) => {
            const v = e.target.value;
            if (v.length > 1) {
              // handle fast typing / paste into a single box
              const digits = v.replace(/\D/g, '').slice(0, length - i);
              const next = chars.slice();
              digits.split('').forEach((d, k) => { next[i + k] = d; });
              onChange(next.join(''));
              focus(Math.min(i + digits.length, length - 1));
            } else {
              setChar(i, v);
              if (v) focus(i + 1);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !ch && i > 0) { focus(i - 1); }
            if (e.key === 'ArrowLeft') focus(i - 1);
            if (e.key === 'ArrowRight') focus(i + 1);
          }}
          onPaste={(e) => {
            e.preventDefault();
            const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
            if (!digits) return;
            const next = chars.slice();
            digits.split('').forEach((d, k) => { next[k] = d; });
            onChange(next.join(''));
            focus(Math.min(digits.length, length - 1));
          }}
          onFocus={(e) => e.target.select()}
          className={cn(
            'h-14 w-11 rounded-(--radius-input) border bg-card text-center font-heading text-xl font-bold text-ink caret-blue transition-all focus-visible:border-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15 sm:h-14 sm:w-12',
            ch ? 'border-blue/50' : 'border-border',
          )}
        />
      ))}
    </div>
  );
}

export { OtpInput };
export type { OtpInputProps };
