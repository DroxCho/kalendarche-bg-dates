import { useMemo } from 'react';
import { BULGARIAN_MONTHS, BULGARIAN_DAYS, getHolidaysForDate, hasNonWorkingHoliday, Holiday } from '@/data/bulgarianHolidays';
import { cn } from '@/lib/utils';
import { Leaf, Flag, Cross } from 'lucide-react';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';
import { getLeaveCellSegments, getSuggestedLeaveDisplayEvents, holidaysNear, mergeLeaveDisplayEvents } from '@/data/leaveDisplayRanges';
import { LeaveCellBars } from './LeaveCellBars';
import type { HolidayType } from './HolidayFilter';

interface YearViewProps {
  year: number;
  onMonthClick?: (month: number) => void;
  /** A click on a date of the month, instead of the month click. */
  onDateClick?: (date: Date) => void;
  /** A click on a leave-suggestion bar, given its date as YYYY-MM-DD. */
  onSuggestionClick?: (date: string) => void;
  activeFilters: HolidayType[];
  /** Show only leave suggestions: no holiday marks and no saved leave. */
  suggestionsOnly?: boolean;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function MiniMonth({ year, month, onMonthClick, onDateClick, onSuggestionClick, activeFilters, suggestionsOnly = false }: { year: number; month: number; onMonthClick?: (() => void) | undefined; onDateClick?: ((date: Date) => void) | undefined; onSuggestionClick?: ((date: string) => void) | undefined; activeFilters: HolidayType[]; suggestionsOnly?: boolean }) {
  const customEventsCtx = useCustomEventsContext();
  const days = useMemo(() => {
    const result: { date: Date; dayNumber: number; isCurrentMonth: boolean; holidays: Holiday[] }[] = [];
    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfWeek = getFirstDayOfMonth(year, month);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Previous month padding
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNumber = daysInPrevMonth - i;
      const date = new Date(prevYear, prevMonth, dayNumber);
      result.push({
        date,
        dayNumber,
        isCurrentMonth: false,
        holidays: [],
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      result.push({
        date,
        dayNumber: day,
        isCurrentMonth: true,
        holidays: getHolidaysForDate(formatDateString(date)),
      });
    }

    // Next month padding
    const remainingDays = 42 - result.length;
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;

    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(nextYear, nextMonth, day);
      result.push({
        date,
        dayNumber: day,
        isCurrentMonth: false,
        holidays: [],
      });
    }

    return result;
  }, [year, month]);

  const leaveSegments = useMemo(() => {
    const dates = days.map(day => day.isCurrentMonth ? formatDateString(day.date) : null);
    const saved = mergeLeaveDisplayEvents(customEventsCtx?.customEvents ?? [], ds => {
      const weekday = new Date(`${ds}T00:00:00Z`).getUTCDay();
      return weekday === 0 || weekday === 6 || hasNonWorkingHoliday(ds);
    });
    const shown = dates.filter((date): date is string => date !== null);
    const first = shown[0];
    const last = shown[shown.length - 1];
    const suggestions = activeFilters.includes('vacation') && first && last
      ? getSuggestedLeaveDisplayEvents(holidaysNear(first, last, getHolidaysForDate), []) : [];
    return getLeaveCellSegments(dates, [...saved, ...suggestions]);
  }, [days, customEventsCtx?.customEvents, activeFilters, suggestionsOnly]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div 
      className={cn("bg-card border border-border rounded-lg p-2", onMonthClick && "cursor-pointer hover:shadow-md transition-shadow")}
      onClick={onMonthClick}
      data-testid={`year-month-${month + 1}`}
    >
      <h3 className="text-sm font-semibold text-center mb-1 text-foreground">
        {BULGARIAN_MONTHS[month]}
      </h3>
      
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0 mb-0.5">
        {BULGARIAN_DAYS.map((day, idx) => (
          <div
            key={day}
            className={cn(
              "text-[8px] text-center font-medium",
              idx === 5 && "text-[hsl(var(--day-saturday))]",
              idx === 6 && "text-[hsl(var(--day-sunday))]",
              idx < 5 && "text-muted-foreground"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0">
        {days.map((day, index) => {
          const isToday = day.date.getTime() === today.getTime() && day.isCurrentMonth;
          const dayOfWeek = day.date.getDay();
          const isSaturday = dayOfWeek === 6;
          const isSunday = dayOfWeek === 0;
          const isNonWorking = day.isCurrentMonth && hasNonWorkingHoliday(formatDateString(day.date));
          const hasNonWorking = !suggestionsOnly && isNonWorking;
          const hasNational = !suggestionsOnly && day.holidays.some(h => h.type === 'national');
          const hasOrthodox = !suggestionsOnly && day.holidays.some(h => h.type === 'orthodox');
          const hasFolk = !suggestionsOnly && day.holidays.some(h => h.type === 'folk');
          const hasFasting = !suggestionsOnly && day.holidays.some(h => h.type === 'fasting');
          const hasNameday = !suggestionsOnly && day.holidays.some(h => h.type === 'nameday');

          const clickable = Boolean(onDateClick) && day.isCurrentMonth;
          const openDay = (event: { stopPropagation: () => void }) => {
            event.stopPropagation();
            onDateClick?.(day.date);
          };

          return (
            <div
              key={index}
              {...(clickable ? {
                role: 'button',
                tabIndex: 0,
                'aria-label': `${day.dayNumber} ${BULGARIAN_MONTHS[month]}`,
                onClick: openDay,
                onKeyDown: (event: React.KeyboardEvent) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openDay(event);
                  }
                },
              } : {})}
              className={cn(
                "relative w-full min-h-8 flex flex-col justify-start text-center text-[9px]",
                clickable && "cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                !day.isCurrentMonth && "opacity-30",
                day.isCurrentMonth && isSaturday && "text-[hsl(var(--day-saturday))]",
                day.isCurrentMonth && isSunday && "text-[hsl(var(--day-sunday))]",
                day.isCurrentMonth && isSaturday && "calendar-day-saturday",
                day.isCurrentMonth && isSunday && "calendar-day-sunday",
                hasNonWorking && !isSaturday && !isSunday && "calendar-day-nonworking",
                isNonWorking && !isToday && "text-[hsl(var(--holiday-nonworking))] font-bold",
                clickable && "rounded-sm hover:bg-secondary",
                hasNational && day.isCurrentMonth && !isToday && "bg-[hsl(var(--holiday-national)/0.3)] rounded-sm",
                hasOrthodox && day.isCurrentMonth && !isToday && !hasNational && "bg-[hsl(var(--holiday-orthodox)/0.3)] rounded-sm"
              )}
              title={suggestionsOnly ? undefined : day.holidays.map(h => h.name).join(', ')}
            >
              <span
                data-testid={isToday ? 'year-today-marker' : isNonWorking ? 'year-nonworking-day' : undefined}
                className={cn(
                  "block h-4",
                  isToday && "mx-auto flex w-4 items-center justify-center rounded-full bg-primary font-bold leading-none text-primary-foreground"
                )}
              >
                {day.dayNumber}
              </span>
              {day.isCurrentMonth && <LeaveCellBars segments={leaveSegments[index] ?? []} date={formatDateString(day.date)} compact onSuggestionClick={onSuggestionClick} />}
              {/* Holiday indicators */}
              {day.isCurrentMonth && (hasFasting || hasFolk || hasNameday) && !isToday && (
                <div className="absolute -top-0.5 -right-0.5 flex gap-0">
                  {hasFasting && <div className="w-1 h-1 rounded-full bg-[hsl(var(--holiday-fasting))]" />}
                  {hasFolk && <div className="w-1 h-1 rounded-full bg-[hsl(var(--holiday-folk))]" />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function YearView({ year, onMonthClick, onDateClick, onSuggestionClick, activeFilters, suggestionsOnly = false }: YearViewProps) {
  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {Array.from({ length: 12 }, (_, month) => (
          <MiniMonth
            key={month}
            year={year}
            month={month}
            activeFilters={activeFilters}
            suggestionsOnly={suggestionsOnly}
            onMonthClick={onMonthClick ? () => onMonthClick(month) : undefined}
            onDateClick={onDateClick}
            onSuggestionClick={onSuggestionClick}
          />
        ))}
      </div>
    </div>
  );
}
