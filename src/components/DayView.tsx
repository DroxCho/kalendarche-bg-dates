import { Fragment, useMemo } from 'react';
import { useCurrentDate } from '@/hooks/useCurrentDate';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, CalendarCheck, Calendar, Flag, Cross, Star, Flower2, Leaf, Palmtree } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  BULGARIAN_DAYS_FULL,
  BULGARIAN_MONTHS,
  getHolidaysForDate,
  hasNonWorkingHoliday,
  Holiday,
} from '@/data/bulgarianHolidays';
import { translateHolidayName, translateHolidayDescription } from '@/data/holidayTranslations';
import { HolidayType } from './HolidayFilter';
import { NoteEditor } from './NoteEditor';
import { BirthdayEditor } from './BirthdayEditor';
import { RecurringEventEditor } from './RecurringEventEditor';
import { ShareButtons } from './ShareButtons';
import { CustomEventEditor } from './CustomEventEditor';
import { NamedayDetails } from './NamedayDetails';
import { SuggestionActions } from './LeavePlanPreview';
import { suggestionsCovering } from '@/data/leaveDisplayRanges';
import { suggestionVariantBorder } from './customEventColors';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';
import { CalendarNote } from '@/hooks/useCalendarNotes';
import { Birthday } from '@/hooks/useBirthdays';
import { RecurringEvent, EventType, EventIcon, EventColor } from '@/hooks/useRecurringEvents';

const ENGLISH_DAYS_FULL = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];
const ENGLISH_MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface DayViewProps {
  /** Leave planning: show only the day's leave suggestions, without personal sections. */
  suggestionsOnly?: boolean;
  focusDate: Date;
  onDateChange: (date: Date) => void;
  activeFilters: HolidayType[];
  notes: Record<string, CalendarNote[]>;
  birthdays: Birthday[];
  recurringEvents: RecurringEvent[];
  onAddNote: (date: string, text: string) => void;
  onUpdateNote: (date: string, noteId: string, text: string) => void;
  onDeleteNote: (date: string, noteId: string) => void;
  onAddBirthday: (name: string, month: number, day: number, year?: number) => void;
  onUpdateBirthday: (id: string, name: string, month: number, day: number, year?: number) => void;
  onDeleteBirthday: (id: string) => void;
  calculateAge: (birthday: Birthday, currentYear: number) => number | null;
  onAddRecurringEvent: (name: string, month: number, day: number, eventType: EventType, year?: number, icon?: EventIcon, color?: EventColor) => void;
  onUpdateRecurringEvent: (id: string, name: string, month: number, day: number, eventType: EventType, year?: number, icon?: EventIcon, color?: EventColor) => void;
  onDeleteRecurringEvent: (id: string) => void;
  calculateYears: (event: RecurringEvent, currentYear: number) => number | null;
}

const vacationText = 'text-[hsl(var(--holiday-vacation))]';

/** Text color of a holiday section: the color of its icon. */
const holidayTextColor: Record<Holiday['type'], string> = {
  national: 'text-[hsl(var(--holiday-national))]',
  orthodox: 'text-[hsl(var(--holiday-orthodox))]',
  nameday: 'text-[hsl(var(--holiday-nameday))]',
  folk: 'text-[hsl(var(--holiday-folk))]',
  fasting: 'text-[hsl(var(--holiday-fasting))]',
  vacation: vacationText,
  nonworking: 'text-[hsl(var(--holiday-nonworking))]',
};

/** Background of a holiday's type badge: a tint of its icon color. */
const holidayBadgeBg: Record<Holiday['type'], string> = {
  national: 'bg-[hsl(var(--holiday-national))]/20',
  orthodox: 'bg-[hsl(var(--holiday-orthodox))]/20',
  nameday: 'bg-[hsl(var(--holiday-nameday))]/20',
  folk: 'bg-[hsl(var(--holiday-folk))]/20',
  fasting: 'bg-[hsl(var(--holiday-fasting))]/20',
  vacation: 'bg-[hsl(var(--holiday-vacation))]/20',
  nonworking: 'bg-[hsl(var(--holiday-nonworking))]/20',
};

function formatDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getHolidayIcon(type: Holiday['type']) {
  switch (type) {
    case 'national': return Flag;
    case 'orthodox': return Cross;
    case 'nameday': return Star;
    case 'folk': return Flower2;
    case 'fasting': return Leaf;
    case 'vacation': return Palmtree;
    default: return Calendar;
  }
}

export function DayView(props: DayViewProps) {
  const { focusDate, onDateChange, activeFilters, notes, birthdays, recurringEvents, calculateAge, calculateYears } = props;
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const customEventsCtx = useCustomEventsContext();

  const today = useCurrentDate();

  const dayOfWeek = focusDate.getDay();
  const dayIdx = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const dayName = isEnglish ? ENGLISH_DAYS_FULL[dayIdx] : BULGARIAN_DAYS_FULL[dayIdx];
  const monthName = isEnglish ? ENGLISH_MONTHS_FULL[focusDate.getMonth()] : BULGARIAN_MONTHS[focusDate.getMonth()];
  const ds = formatDateString(focusDate);

  const allHolidays = getHolidaysForDate(ds);
  const shown = activeFilters.length === 0 ? [] : allHolidays.filter(h => activeFilters.includes(h.type));
  // A suggestion is stored on its leave dates only; show it on every day of its break, as the bars in the other views do.
  const suggestions = activeFilters.includes('vacation') ? suggestionsCovering(ds, getHolidaysForDate) : [];
  const firstSuggestion = shown.findIndex(h => h.type === 'vacation');
  const others = shown.filter(h => h.type !== 'vacation');
  const insertAt = firstSuggestion === -1 ? others.length : firstSuggestion;
  const holidays = [...others.slice(0, insertAt), ...suggestions, ...others.slice(insertAt)];
  const hasVariants = suggestions.some(h => (h.vacationVariant ?? 0) > 0);
  // Saved leave sits right under the suggestions when the day has both; otherwise it stays with the personal sections.
  const leaveEvents = customEventsCtx?.getCustomEventsForDate(ds) ?? [];
  const onLeave = leaveEvents.length > 0 && dayIdx < 5 && !hasNonWorkingHoliday(ds);
  const leaveAfterSuggestions = leaveEvents.length > 0 && suggestions.length > 0;
  const lastSuggestionIndex = insertAt + suggestions.length - 1;
  const leaveEditor = customEventsCtx ? (
    <CustomEventEditor
      compact
      date={ds}
      events={leaveEvents}
      onAdd={customEventsCtx.addCustomEvent}
      onUpdate={customEventsCtx.updateCustomEvent}
      onDelete={customEventsCtx.deleteCustomEvent}
    />
  ) : null;
  const hasNonWorking = hasNonWorkingHoliday(ds);
  const dayNotes = notes[ds] || [];
  const dayBirthdays = birthdays.filter(b => b.month === focusDate.getMonth() + 1 && b.day === focusDate.getDate());
  const dayEvents = recurringEvents.filter(e => e.month === focusDate.getMonth() + 1 && e.day === focusDate.getDate());

  const isToday = focusDate.getTime() === today.getTime();
  const isWeekend = dayIdx === 5 || dayIdx === 6;

  const handlePrev = () => {
    const d = new Date(focusDate);
    d.setDate(d.getDate() - 1);
    onDateChange(d);
  };
  const handleNext = () => {
    const d = new Date(focusDate);
    d.setDate(d.getDate() + 1);
    onDateChange(d);
  };
  const handleToday = () => onDateChange(new Date());

  return (
    <div className="animate-fade-in space-y-4">
      <div className="flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" onClick={handlePrev} className="h-10 w-10 shrink-0">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2 flex-wrap justify-center min-w-0">
          <h2 data-testid="day-date" data-on-leave={onLeave} className={cn(
            'flex items-center justify-center gap-2 text-xl sm:text-2xl md:text-3xl font-display font-semibold text-center',
            dayIdx === 5 && 'text-[hsl(var(--day-saturday))]',
            dayIdx === 6 && 'text-[hsl(var(--day-sunday))]',
            hasNonWorking && !isWeekend && "text-[hsl(var(--holiday-nonworking))]",
            !isWeekend && !hasNonWorking && !onLeave && 'text-foreground',
            onLeave && 'text-green-600 dark:text-green-400',
          )}>
            {onLeave && <Palmtree className="h-6 w-6 shrink-0" />}
            {focusDate.getDate()} {monthName} {focusDate.getFullYear()}
          </h2>
          {!isToday && (
            <Button variant="secondary" size="sm" onClick={handleToday} className="gap-1.5 bg-emerald-100 text-emerald-700 border-2 border-emerald-700 hover:bg-emerald-200 hover:text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-400 dark:hover:bg-emerald-900/60">
              <CalendarCheck className="h-4 w-4" />
              {t('calendar.today')}
            </Button>
          )}
        </div>
        <Button variant="outline" size="icon" onClick={handleNext} className="h-10 w-10 shrink-0">
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground -mt-2">{dayName}</p>

      <div className="day-view max-w-2xl mx-auto bg-card border border-border rounded-xl p-5 space-y-4">
        {holidays.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">{t(props.suggestionsOnly ? 'holidays.noLeaveSuggestion' : 'holidays.noHolidays')}</p>
        ) : (
          holidays.map((holiday, idx) => {
            const Icon = getHolidayIcon(holiday.type);
            const desc = holiday.type === 'vacation' ? (isEnglish ? holiday.descriptionEn : holiday.description) : holiday.description ? undefined : translateHolidayDescription(holiday.name, i18n.language, {});
            return (
              <Fragment key={idx}>
              <div
                {...(holiday.type === 'vacation' ? { 'data-testid': 'day-suggestion', 'data-variant': holiday.vacationVariant ?? 0 } : {})}
                className={cn(
                  'p-4 rounded-lg border flex items-start gap-3',
                  holiday.type === 'national' && 'bg-[hsl(var(--holiday-national))]/10 border-[hsl(var(--holiday-national))]/30',
                  holiday.type === 'orthodox' && 'bg-[hsl(var(--holiday-orthodox))]/10 border-[hsl(var(--holiday-orthodox))]/30',
                  holiday.type === 'nameday' && 'bg-[hsl(var(--holiday-nameday))]/10 border-[hsl(var(--holiday-nameday))]/30',
                  holiday.type === 'folk' && 'bg-[hsl(var(--holiday-folk))]/10 border-[hsl(var(--holiday-folk))]/30',
                  holiday.type === 'fasting' && 'bg-[hsl(var(--holiday-fasting))]/10 border-[hsl(var(--holiday-fasting))]/30',
                  holiday.type === 'vacation' && 'bg-[hsl(var(--holiday-vacation))]/10 border-[hsl(var(--holiday-vacation))]/30',
                  holiday.type === 'nonworking' && 'bg-[hsl(var(--holiday-nonworking))]/10 border-[hsl(var(--holiday-nonworking))]/30',
                  holiday.type === 'vacation' && suggestionVariantBorder(holiday.vacationVariant),
                )}
              >
                <Icon className={cn('w-5 h-5 mt-0.5 shrink-0', holidayTextColor[holiday.type])} />
                <div className="flex-1 min-w-0">
                  <h3 className={cn('font-semibold', holidayTextColor[holiday.type])}>{translateHolidayName(holiday.name, i18n.language)}</h3>
                  <span data-testid="day-holiday-badge" className={cn('inline-block text-xs capitalize px-2 py-0.5 rounded-full mt-1', holidayTextColor[holiday.type], holidayBadgeBg[holiday.type])}>{t(`holidays.${holiday.type}`)}</span>
                  {holiday.type === 'vacation' && hasVariants && <span data-testid="day-suggestion-variant" className={cn('inline-block text-xs px-2 py-0.5 rounded-full mt-1 ml-1', holidayTextColor[holiday.type], holidayBadgeBg[holiday.type])}>{t(holiday.vacationBridge ? 'leavePlan.variantBridge' : (holiday.vacationVariant ?? 0) > 0 ? 'leavePlan.variantPart' : 'leavePlan.variantCombined')}</span>}
                  {desc && <p data-testid="day-holiday-description" className={cn('text-sm mt-2 leading-relaxed', holidayTextColor[holiday.type])}>{desc}</p>}
                  <NamedayDetails holiday={holiday} language={i18n.language} textClassName={holidayTextColor[holiday.type]} />
                  {holiday.type === 'vacation' && <SuggestionActions holiday={holiday} />}
                </div>
              </div>
              {leaveAfterSuggestions && idx === lastSuggestionIndex && leaveEditor}
              </Fragment>
            );
          })
        )}

        <div data-testid="day-personal-sections" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {!props.suggestionsOnly && <>
        <NoteEditor
          compact
          date={ds}
          notes={dayNotes}
          onAdd={props.onAddNote}
          onUpdate={props.onUpdateNote}
          onDelete={props.onDeleteNote}
        />

        <BirthdayEditor
          compact
          date={ds}
          birthdays={dayBirthdays}
          onAdd={props.onAddBirthday}
          onUpdate={props.onUpdateBirthday}
          onDelete={props.onDeleteBirthday}
          currentYear={focusDate.getFullYear()}
          calculateAge={calculateAge}
        />

        <RecurringEventEditor
          compact
          date={ds}
          events={dayEvents}
          onAdd={props.onAddRecurringEvent}
          onUpdate={props.onUpdateRecurringEvent}
          onDelete={props.onDeleteRecurringEvent}
          currentYear={focusDate.getFullYear()}
          calculateYears={calculateYears}
        />
        </>}

        {!leaveAfterSuggestions && leaveEditor}
        </div>

        {!props.suggestionsOnly && <ShareButtons date={focusDate} holidays={allHolidays} />}
      </div>
    </div>
  );
}
