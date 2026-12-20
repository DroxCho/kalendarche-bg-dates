import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';
import { CalendarDays, CalendarRange, Grid3X3, Palmtree, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link as PathLink } from '@/lib/router-compat';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

const pill = 'flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full transition-all duration-200 border';
const idle = 'bg-muted text-muted-foreground border-border hover:bg-secondary hover:text-foreground';

/** The Day/Week/Month/Year row with the leave-planning button after it, shared by the calendar and the planning page. */
export function ViewModeButtons({ active, onSelect, planningYear }: {
  active: CalendarViewMode | 'leave-planning';
  /** Switches the view in place; without it the buttons open the calendar in that view. */
  onSelect?: (mode: CalendarViewMode) => void;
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
      {modes.map(({ mode, icon, label }) => {
        const className = cn(pill, active === mode ? 'bg-primary text-primary-foreground border-primary' : idle);
        return onSelect ? (
          <button key={mode} onClick={() => onSelect(mode)} className={className}>
            {icon}
            {label}
          </button>
        ) : (
          <PathLink key={mode} to={`/?view=${mode}`} className={className}>
            {icon}
            {label}
          </PathLink>
        );
      })}
      <Link
        to="/leave-planning"
        search={planningYear === undefined ? {} : { year: planningYear }}
        aria-current={active === 'leave-planning' ? 'page' : undefined}
        className={cn(
          pill,
          'bg-[hsl(var(--holiday-vacation))] text-white border-[hsl(var(--holiday-vacation))] hover:opacity-90',
          active === 'leave-planning' && 'ring-2 ring-[hsl(var(--holiday-vacation)/0.35)] ring-offset-1 ring-offset-background',
        )}
      >
        <Palmtree className="w-3 h-3" />
        {t('holidays.leavePlanning')}
      </Link>
    </>
  );
}

export function parseViewMode(value: string | null): CalendarViewMode | null {
  return value === 'day' || value === 'week' || value === 'month' || value === 'year' ? value : null;
}
