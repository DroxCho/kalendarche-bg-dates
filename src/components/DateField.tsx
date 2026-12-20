import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DayPicker } from 'react-day-picker';
import { format, parse } from 'date-fns';
import { bg, enGB } from 'date-fns/locale';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const KEY_FORMAT = 'yyyy-MM-dd';
const toDate = (key: string) => parse(key, KEY_FORMAT, new Date());

interface DateFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  min?: string | undefined; // YYYY-MM-DD
  label: string;
  className?: string | undefined;
}

/** Date picker that follows the app language, unlike the browser's own date input. */
export function DateField({ value, onChange, min, label, className }: DateFieldProps) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const locale = i18n.language.startsWith('bg') ? bg : enGB;
  const selected = toDate(value);
  const minDate = min ? toDate(min) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            'flex h-8 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          <span>{format(selected, locale === bg ? "d MMMM yyyy 'г.'" : 'd MMMM yyyy', { locale })}</span>
          <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <DayPicker
          mode="single"
          locale={locale}
          weekStartsOn={1}
          showOutsideDays
          selected={selected}
          defaultMonth={selected}
          {...(minDate ? { disabled: { before: minDate } } : {})}
          onSelect={date => {
            if (!date) return;
            onChange(format(date, KEY_FORMAT));
            setOpen(false);
          }}
          classNames={{
            months: 'relative',
            month: 'space-y-3',
            month_caption: 'flex h-7 items-center justify-center',
            caption_label: 'text-sm font-medium capitalize',
            nav: 'absolute inset-x-0 top-0 flex items-center justify-between',
            button_previous: 'inline-flex h-7 w-7 items-center justify-center rounded-md border border-input hover:bg-accent',
            button_next: 'inline-flex h-7 w-7 items-center justify-center rounded-md border border-input hover:bg-accent',
            month_grid: 'border-collapse',
            weekday: 'h-8 w-9 text-xs font-normal text-muted-foreground',
            day: 'h-9 w-9 p-0 text-center text-sm',
            day_button: 'inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-green-500/10',
            selected: '[&>button]:bg-green-600 [&>button]:text-white [&>button]:hover:bg-green-600',
            today: 'font-semibold text-green-600',
            outside: 'text-muted-foreground opacity-50',
            disabled: 'pointer-events-none text-muted-foreground opacity-40',
            hidden: 'invisible',
          }}
          components={{
            Chevron: ({ orientation }) =>
              orientation === 'left' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />,
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
