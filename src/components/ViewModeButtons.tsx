import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';
import { CalendarDays, CalendarRange, Grid3X3, Palmtree, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

const pill = 'flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full transition-all duration-200 border';

/** The Day/Week/Month/Year row; on the calendar the leave-planning button follows it. */
export function ViewModeButtons({ active, onSelect, planningYear }: {
  active: CalendarViewMode;
  onSelect: (mode: CalendarViewMode) => void;
  /** Shows the leave-planning button, opening that page on this year. */
  planningYear?: number;
}) {
  const { t } = useTranslation();
  const modes = [
    { mode: 'day' as const, icon: <Sun className="w-3 h-3" />, label: t('calendar.day', 'Ден') },
    { mode: 'week' as const, icon: <CalendarRange className="w-3 h-3" />, label: t('calendar.week', 'Седмица') },
    { mode: 'month' as const, icon: <CalendarDays className="w-3 h-3" />, label: t('calendar.month', 'Месец') },
    { mode: 'year' as const, icon: <Grid3X3 className="w-3 h-3" />, label: t('calendar.year', 'Година') },
  ];

  return (
    <>
      {modes.map(({ mode, icon, label }) => (
        <button
          key={mode}
          aria-pressed={active === mode}
          onClick={() => onSelect(mode)}
          className={cn(
            pill,
            active === mode
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-muted text-muted-foreground border-border hover:bg-secondary hover:text-foreground',
          )}
        >
          {icon}
          {label}
        </button>
      ))}
      {planningYear !== undefined && (
        <Link
          to="/leave-planning"
          search={{ year: planningYear }}
          className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[hsl(var(--holiday-vacation))] bg-[hsl(var(--holiday-vacation))] px-3 text-sm font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Palmtree className="h-4 w-4 shrink-0" />
          {t('holidays.leavePlanning')}
        </Link>
      )}
    </>
  );
}

export function parseViewMode(value: unknown): CalendarViewMode | null {
  return value === 'day' || value === 'week' || value === 'month' || value === 'year' ? value : null;
}
