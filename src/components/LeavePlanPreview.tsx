import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarRange, Leaf, Palmtree } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { BULGARIAN_DAYS_FULL, getHolidaysForDate, hasNonWorkingHoliday, type Holiday } from '@/data/bulgarianHolidays';
import { translateHolidayName } from '@/data/holidayTranslations';
import { isIntermediateFastingDay } from '@/data/sidebarHolidays';
import { getLeaveCellSegments, suggestionsCovering } from '@/data/leaveDisplayRanges';
import { previewWeeks, type LeavePlanPeriod } from '@/data/leavePlan';
import { HolidayFilter, type HolidayType } from './HolidayFilter';
import { LeaveLegend } from './LeaveLegend';
import { LeaveCellBars } from './LeaveCellBars';
import { SuggestedLeaveButton } from './SuggestedLeaveButton';

const ALL_TYPES: HolidayType[] = ['national', 'orthodox', 'nameday', 'folk', 'fasting', 'vacation'];
const ENGLISH_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CHIP: Partial<Record<HolidayType, string>> = {
  national: 'bg-[hsl(var(--holiday-national))]',
  orthodox: 'bg-[hsl(var(--holiday-orthodox))]',
  nameday: 'bg-[hsl(var(--holiday-nameday))]',
  folk: 'bg-[hsl(var(--holiday-folk))]',
  fasting: 'bg-[hsl(var(--holiday-fasting))]',
  nonworking: 'bg-[hsl(var(--holiday-nonworking))]',
};

/** “Преглед”: the weeks of one planned period as the weekly calendar, opened on top of the planner. */
export function LeavePlanPreview({ period, label }: { period: LeavePlanPeriod; label: string }) {
  const { t, i18n } = useTranslation();
  const [filters, setFilters] = useState<HolidayType[]>(ALL_TYPES);
  const english = i18n.language === 'en';
  // A short variant is previewed together with the long break it belongs to, so both can be compared.
  const longer = useMemo(() => {
    if ((period.holiday.vacationVariant ?? 0) === 0) return null;
    const found = suggestionsCovering(period.start, getHolidaysForDate).find(h =>
      (h.vacationVariant ?? 0) === 0 && h.vacationRange && h.vacationRange[0] <= period.start && h.vacationRange[1] >= period.finish);
    return found?.vacationRange ? { name: found.name, start: found.vacationRange[0], finish: found.vacationRange[1] } : null;
  }, [period]);
  const first = longer?.start ?? period.start;
  const last = longer?.finish ?? period.finish;
  const weeks = useMemo(() => previewWeeks(first, last), [first, last]);
  const dates = useMemo(() => weeks.flat(), [weeks]);
  const showLeave = filters.includes('vacation');
  const segments = useMemo(
    () => getLeaveCellSegments(dates, showLeave ? [
      ...(longer ? [{
        id: `suggestion:long:${longer.start}`,
        title: longer.name,
        startDate: longer.start,
        endDate: longer.finish,
        allDay: true,
        color: 'green' as const,
        suggestionVariant: 0,
      }] : []),
      {
        id: `suggestion:${period.leaveDates.join(',')}`,
        title: period.holiday.name,
        startDate: period.start,
        endDate: period.finish,
        allDay: true,
        color: 'green' as const,
        suggestionVariant: period.holiday.vacationVariant ?? 0,
      },
    ] : []),
    [dates, showLeave, period, longer],
  );
  const dayMonth = useMemo(
    () => new Intl.DateTimeFormat(english ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    [english],
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-auto min-h-9 gap-2 text-[hsl(var(--leave-plan))] hover:bg-[hsl(var(--leave-plan))]/10 hover:text-[hsl(var(--leave-plan))] dark:text-emerald-400 dark:hover:text-emerald-400">
          <CalendarRange className="h-4 w-4 shrink-0" />
          {t('leavePlan.preview')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto rounded-lg p-4 sm:p-6">
        <LeaveLegend dialog />
        <DialogHeader>
          <DialogTitle className="text-center text-[20px]">{t('leavePlan.previewTitle')}</DialogTitle>
          <DialogDescription className="text-center">{label}</DialogDescription>
        </DialogHeader>

        <HolidayFilter activeFilters={filters} onFilterChange={setFilters} />

        <div className="overflow-x-auto">
          <div className="min-w-[840px] space-y-3" data-testid="leave-plan-preview">
            {weeks.map((week, row) => (
              <div key={week[0]} className="grid grid-cols-7 gap-0" data-testid="leave-plan-preview-week">
                {week.map((date, idx) => {
                  const all = getHolidaysForDate(date);
                  const visible = all.filter(h => filters.includes(h.type) && !isIntermediateFastingDay(h) && h.type !== 'vacation');
                  const weekend = idx >= 5;
                  const nonWorking = hasNonWorkingHoliday(date);
                  const leave = showLeave && period.leaveDates.includes(date);
                  return (
                    <div
                      key={date}
                      data-testid={`leave-plan-preview-day-${date}`}
                      className={cn(
                        'flex min-h-[200px] flex-col border-y border-l border-border bg-card p-3 text-left last:border-r',
                        idx === 5 && 'bg-[hsl(var(--day-saturday-bg))]',
                        (idx === 6 || (nonWorking && !weekend)) && 'bg-[hsl(var(--day-sunday-bg))]',
                      )}
                    >
                      <div className="mb-2 flex h-10 items-start justify-between">
                        <div className="flex flex-col">
                          <span className={cn(
                            'text-[11px] font-medium uppercase tracking-wide',
                            idx === 5 && 'text-[hsl(var(--day-saturday))]',
                            idx === 6 && 'text-[hsl(var(--day-sunday))]',
                            !weekend && 'text-muted-foreground',
                          )}>
                            {english ? ENGLISH_DAYS[idx] : BULGARIAN_DAYS_FULL[idx]}
                          </span>
                          <span className={cn(
                            'mt-1 text-xl font-semibold leading-none',
                            idx === 5 && 'text-[hsl(var(--day-saturday))]',
                            idx === 6 && 'text-[hsl(var(--day-sunday))]',
                            nonWorking && !weekend && 'text-[hsl(var(--holiday-nonworking))]',
                          )}>
                            {dayMonth.format(new Date(`${date}T00:00:00Z`))}
                          </span>
                        </div>
                        {filters.includes('fasting') && all.some(h => h.type === 'fasting') && (
                          <Leaf className="h-3.5 w-3.5 text-[hsl(var(--holiday-fasting))]" />
                        )}
                      </div>
                      <div className="mb-1"><LeaveCellBars segments={segments[row * 7 + idx] ?? []} date={date} /></div>
                      <div className="flex-1 space-y-1">
                        {leave && (
                          <div data-testid="leave-plan-preview-leave" className="flex items-center gap-1 rounded border border-[hsl(var(--holiday-vacation))] px-1.5 py-1 text-sm font-medium leading-5 text-[hsl(var(--holiday-vacation))]">
                            <Palmtree className="h-3 w-3 shrink-0" />
                            {t('leavePlan.leaveDay')}
                          </div>
                        )}
                        {visible.map((h, i) => (
                          <div key={i} className={cn('whitespace-normal break-words rounded px-1.5 py-1 text-sm leading-5 text-white', CHIP[h.type])}>
                            {translateHolidayName(h.name, i18n.language)}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The add button of one leave suggestion with “Преглед” beside it, as in the leave planner. */
export function SuggestionActions({ holiday }: { holiday: Holiday }) {
  const { i18n } = useTranslation();
  const leaveDates = [...(holiday.vacationDates ?? [holiday.date])].sort();
  const [start, finish] = holiday.vacationRange ?? [leaveDates[0] ?? holiday.date, leaveDates[leaveDates.length - 1] ?? holiday.date];
  const format = (date: string) => new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const daysOff = Math.round((Date.parse(`${finish}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2" data-testid="suggestion-actions">
      <SuggestedLeaveButton holiday={holiday} className="mt-0" />
      <LeavePlanPreview period={{ holiday, leaveDates, start, finish, daysOff, school: false }} label={`${format(start)} – ${format(finish)}`} />
    </div>
  );
}
