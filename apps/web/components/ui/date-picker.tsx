'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { CalendarBlank, CaretDown } from '@phosphor-icons/react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

function DatePicker({ value, onChange, placeholder = 'Pick a date', disabled, className }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            'h-12 w-full justify-start gap-2.5 rounded-(--radius-input) border-border bg-card px-4 text-[15px] font-normal text-ink shadow-[inset_0_1px_2px_rgba(11,18,32,0.04)] hover:bg-shell',
            !value && 'text-muted-foreground/70',
            className,
          )}
        >
          <CalendarBlank className="h-4.5 w-4.5 text-muted" />
          {value ? format(value, 'PPP') : <span>{placeholder}</span>}
          <CaretDown className="ml-auto h-4 w-4 text-muted" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <DayPicker
          mode="single"
          selected={value}
          onSelect={(d) => { onChange?.(d); setOpen(false); }}
          showOutsideDays
          className="p-3"
          classNames={{
            months: 'flex flex-col sm:flex-row gap-4',
            month: 'flex flex-col gap-3',
            month_caption: 'flex justify-center pt-1 relative items-center',
            caption_label: 'text-sm font-semibold text-ink',
            nav: 'absolute inset-x-0 top-1 flex items-center justify-between px-1',
            button_previous: 'h-7 w-7 rounded-md border border-border bg-card text-ink hover:bg-shell inline-flex items-center justify-center',
            button_next: 'h-7 w-7 rounded-md border border-border bg-card text-ink hover:bg-shell inline-flex items-center justify-center',
            month_grid: 'w-full border-collapse',
            weekdays: 'flex',
            weekday: 'text-muted-foreground w-9 font-normal text-[11px] uppercase',
            week: 'flex w-full mt-1',
            day: 'h-9 w-9 text-center text-sm p-0 relative',
            day_button: 'h-9 w-9 w-full rounded-md text-ink hover:bg-shell inline-flex items-center justify-center transition-colors',
            selected: 'bg-blue text-white hover:bg-blue/90 font-semibold rounded-md',
            today: 'ring-1 ring-blue/40 rounded-md',
            outside: 'text-muted-foreground/50',
            disabled: 'text-muted-foreground/40',
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker };
