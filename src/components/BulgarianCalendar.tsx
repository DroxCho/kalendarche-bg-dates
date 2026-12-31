import { useState, useCallback, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Palmtree } from 'lucide-react';
import { PlanningLoader } from './PlanningLoader';
import { LeavePlanDialog } from './LeavePlanDialog';
import { ViewModeButtons, type CalendarViewMode } from './ViewModeButtons';
import { Button } from '@/components/ui/button';
import { CalendarGrid } from './CalendarGrid';
import { MonthPaginator } from './MonthPaginator';
import { CalendarLegend } from './CalendarLegend';
import { HolidaySidebar } from './HolidaySidebar';
import { HolidaySearch } from './HolidaySearch';
import { HolidayFilter, HolidayType } from './HolidayFilter';
import { getMonthRange, getHolidaysForDate } from '@/data/bulgarianHolidays';
import { useCurrentDate } from '@/hooks/useCurrentDate';
import { useCalendarNotes, ImportResult as NotesImportResult } from '@/hooks/useCalendarNotes';
import { useBirthdays, ImportResult as BirthdaysImportResult } from '@/hooks/useBirthdays';
import { useRecurringEvents, ImportResult as EventsImportResult } from '@/hooks/useRecurringEvents';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { parseUrlDate } from '@/lib/sharing';
import { getCalendarOpeningDate } from '@/lib/calendarOpeningDate';
import { HolidayModal } from './HolidayModal';
import { ExportPrintButtons } from './ExportPrintButtons';
import { PrintPreview } from './PrintPreview';
import { PrintAllCalendar } from './PrintAllCalendar';


const YearView = lazy(() => import('./YearView').then((module) => ({ default: module.YearView })));
const WeekView = lazy(() => import('./WeekView').then((module) => ({ default: module.WeekView })));
const DayView = lazy(() => import('./DayView').then((module) => ({ default: module.DayView })));

const NO_NOTES: Record<string, never[]> = {};
const NO_ENTRIES: never[] = [];
const ALL_HOLIDAY_TYPES: HolidayType[] = ['national', 'orthodox', 'nameday', 'folk', 'fasting', 'vacation'];

export type { CalendarViewMode };

// Today's dialog opens by itself once per page load, not on every return to the calendar.
let dayDialogAutoOpened = false;

interface BulgarianCalendarProps {
  viewMode: CalendarViewMode;
  setViewMode: (mode: CalendarViewMode) => void;
  /** Leave planning: every view shows only leave suggestions, behind one filter. */
  planning?: boolean;
  /** Year to open on when it is not the current one. */
  initialYear?: number | undefined;
}


export function BulgarianCalendar({ viewMode, setViewMode, planning = false, initialYear }: BulgarianCalendarProps) {
  const { t } = useTranslation();
  const months = useMemo(() => getMonthRange(), []);
  const planYears = useMemo(() => [...new Set(months.filter(m => months.filter(o => o.year === m.year).length === 12).map(m => m.year))], [months]);
  const currentDate = useCurrentDate();
  const [currentIndex, setCurrentIndex] = useState(() => {
    const now = new Date();
    if (initialYear !== undefined && initialYear !== now.getFullYear()) {
      const first = months.findIndex(m => m.year === initialYear);
      if (first >= 0) return first;
    }
    const idx = months.findIndex(m => m.year === now.getFullYear() && m.month === now.getMonth());
    return idx >= 0 ? idx : 0;
  });
  const [allFilters, setActiveFilters] = useState<HolidayType[]>(ALL_HOLIDAY_TYPES);
  const activeFilters = useMemo<HolidayType[]>(() => planning ? ['vacation'] : allFilters, [planning, allFilters]);
  const [focusDate, setFocusDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [printAll, setPrintAll] = useState(false);
  const [sharedDate, setSharedDate] = useState<Date | null>(() => getCalendarOpeningDate(parseUrlDate()));
  const [sharedModalOpen, setSharedModalOpen] = useState(() => !planning && (!dayDialogAutoOpened || parseUrlDate() !== null));
  useEffect(() => {
    if (!planning) dayDialogAutoOpened = true;
  }, [planning]);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [printPreviewMode, setPrintPreviewMode] = useState<'month' | 'year'>('month');
  const { toast } = useToast();
  
  const handleNotesImport = useCallback((result: NotesImportResult) => {
    toast({
      title: 'Бележки импортирани',
      description: `${result.count} бележки бяха синхронизирани с вашия профил.`
    });
  }, [toast]);
  
  const handleBirthdaysImport = useCallback((result: BirthdaysImportResult) => {
    toast({
      title: 'Рождени дни импортирани',
      description: `${result.count} рождени дни бяха синхронизирани с вашия профил.`
    });
  }, [toast]);

  const handleEventsImport = useCallback((result: EventsImportResult) => {
    toast({
      title: 'Събития импортирани',
      description: `${result.count} годишнини бяха синхронизирани с вашия профил.`
    });
  }, [toast]);
  
  const personal = useCalendarNotes(handleNotesImport);
  const { addNote, updateNote, removeNote, moveNote } = personal;
  // Leave planning shows suggestions only, so personal entries stay out of its views.
  const notes = planning ? NO_NOTES : personal.notes;
  const { birthdays: allBirthdays, addBirthday, updateBirthday, removeBirthday, getBirthdaysForDateString, calculateAge } = useBirthdays(handleBirthdaysImport);
  const birthdays = planning ? NO_ENTRIES : allBirthdays;
  const { events: allRecurringEvents, addEvent, updateEvent, removeEvent, getEventsForDate, calculateYears } = useRecurringEvents(handleEventsImport);
  const recurringEvents = planning ? NO_ENTRIES : allRecurringEvents;
  const { user } = useAuth();
  
  
  const currentMonth = months[currentIndex] ?? { year: currentDate.getFullYear(), month: currentDate.getMonth() };

  // Handle shared URL on mount
  useEffect(() => {
    const dateStr = parseUrlDate();
    if (dateStr) {
      const [year = NaN, month = NaN, day = NaN] = dateStr.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      
      // Navigate to the month
      const index = months.findIndex(m => m.year === year && m.month === month - 1);
      if (index !== -1) {
        setCurrentIndex(index);
      }
      
      // Open modal for that date
      setSharedDate(date);
      setSharedModalOpen(true);
      
      // Clean URL without refreshing page
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [months]);

  const handleYearDateClick = useCallback((date: Date) => {
    const index = months.findIndex(m => m.year === date.getFullYear() && m.month === date.getMonth());
    if (index !== -1) setCurrentIndex(index);
    setFocusDate(date);
    setViewMode('day');
  }, [months, setViewMode]);

  const handleSuggestionClick = useCallback((dateString: string) => {
    const [y, m, d] = dateString.split('-').map(Number);
    if (!y || !m || !d) return;
    setSharedDate(new Date(y, m - 1, d));
    setSharedModalOpen(true);
  }, []);

  const handleSearchDateSelect = useCallback((dateString: string) => {
    const [year = NaN, monthNumber = NaN, day = NaN] = dateString.split('-').map(Number);
    const month = monthNumber - 1;
    const date = new Date(year, month, day);
    const index = months.findIndex(m => m.year === year && m.month === month);
    if (index !== -1) {
      setCurrentIndex(index);
      setViewMode('month');
    }
    setFocusDate(date);
    setSharedDate(date);
    setSharedModalOpen(true);
  }, [months, setViewMode]);

  // Find current month index for "Today" button
  const todayMonthIndex = useMemo(() => {
    return months.findIndex(m => m.year === currentDate.getFullYear() && m.month === currentDate.getMonth());
  }, [months, currentDate]);

  // When the day rolls over (tab left open past midnight), follow the new
  // current month/day unless the user has navigated somewhere else manually.
  const prevTodayIndexRef = useRef(todayMonthIndex);
  useEffect(() => {
    const prev = prevTodayIndexRef.current;
    if (prev === todayMonthIndex) return;
    prevTodayIndexRef.current = todayMonthIndex;
    setCurrentIndex(idx => (idx === prev && todayMonthIndex !== -1 ? todayMonthIndex : idx));
    setFocusDate(prevDate => {
      const prevDay = new Date(prevDate);
      prevDay.setHours(0, 0, 0, 0);
      const yesterday = new Date(currentDate);
      yesterday.setDate(yesterday.getDate() - 1);
      return prevDay.getTime() === yesterday.getTime() ? new Date(currentDate) : prevDate;
    });
  }, [todayMonthIndex, currentDate]);

  const isViewingCurrentMonth = currentIndex === todayMonthIndex;

  const handleGoToToday = useCallback(() => {
    if (todayMonthIndex !== -1) {
      setCurrentIndex(todayMonthIndex);
      setViewMode('month');
    }
  }, [todayMonthIndex, setViewMode]);

  const handleYearMonthClick = useCallback((month: number) => {
    const index = months.findIndex(m => m.year === currentMonth.year && m.month === month);
    if (index !== -1) {
      setCurrentIndex(index);
      setViewMode('month');
    }
  }, [months, currentMonth.year, setViewMode]);

  const handlePrintAll = useCallback(() => {
    setPrintAll(true);
  }, []);

  const handlePrintPreview = useCallback((mode: 'month' | 'year') => {
    setPrintPreviewMode(mode);
    setPrintPreviewOpen(true);
  }, []);

  // Trigger print when printAll is set, then reset
  useEffect(() => {
    if (printAll) {
      // Small delay to ensure DOM updates
      const timeout = setTimeout(() => {
        window.print();
        setPrintAll(false);
      }, 100);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [printAll]);

  const portalTarget = document.getElementById('export-print-portal');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {portalTarget && createPortal(
        <ExportPrintButtons
          year={currentMonth.year}
          month={currentMonth.month}
          activeFilters={activeFilters}
          onPrintAll={handlePrintAll}
          onPrintPreview={handlePrintPreview}
        />,
        portalTarget
      )}
      {!planning && (
        <div className="print:hidden">
          <HolidaySearch onSelectDate={handleSearchDateSelect} />
        </div>
      )}
      
      {(viewMode === 'month' || viewMode === 'year') && (
        <div className={`${printAll ? 'print:hidden' : ''}`}>
          <MonthPaginator
            currentIndex={currentIndex}
            onIndexChange={setCurrentIndex}
            onGoToToday={handleGoToToday}
            showTodayButton={(planning && viewMode === 'year' ? currentMonth.year !== currentDate.getFullYear() : !isViewingCurrentMonth || viewMode === 'year') && todayMonthIndex !== -1}
            yearOnly={viewMode === 'year'}
            yearHeading={viewMode === 'year'}
          />
        </div>
      )}

      {planning && (
        <div className="flex justify-center print:hidden">
          <LeavePlanDialog year={currentMonth.year} years={planYears} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
        <ViewModeButtons active={viewMode} onSelect={setViewMode} {...(planning ? {} : { planningYear: currentMonth.year })} />
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        {planning ? (
          <>
            <span className="text-sm text-muted-foreground">{t('legend.label')}</span>
            <span
              data-testid="leave-planning-legend"
              title={t('holidays.vacationHint')}
              className="flex items-center gap-1.5 rounded-full border border-[hsl(var(--holiday-vacation))] bg-[hsl(var(--holiday-vacation))] px-2.5 py-1 text-xs text-white"
            >
              <Palmtree className="w-3 h-3" />
              {t('legend.suggestedLeave')}
            </span>
            <span
              data-testid="saved-leave-legend"
              className="flex items-center gap-1.5 rounded-full border border-green-500 bg-green-500 px-2.5 py-1 text-xs text-white"
            >
              <Palmtree className="w-3 h-3" />
              {t('legend.savedLeave')}
            </span>
          </>
        ) : (
          <HolidayFilter
            activeFilters={activeFilters}
            onFilterChange={setActiveFilters}
          />
        )}
      </div>

      {/* Print all calendar - only visible when printing all */}
      {printAll && (
        <PrintAllCalendar activeFilters={activeFilters} notes={notes} />
      )}

      {/* Regular view - hidden when printing all */}
      <div className={printAll ? 'print:hidden' : ''}>
        <PlanningLoader planning={planning} loadKey={planning ? `${currentMonth.year}-${viewMode}` : viewMode} yearLayout={viewMode === 'year'}>
        {viewMode === 'month' && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0">
              <CalendarGrid
                year={currentMonth.year}
                month={currentMonth.month}
                activeFilters={activeFilters}
                notes={notes}
                birthdays={birthdays}
                recurringEvents={recurringEvents}
                onAddNote={addNote}
                onUpdateNote={updateNote}
                onDeleteNote={removeNote}
                modalNotes={personal.notes}
              onMoveNote={moveNote}
                onAddBirthday={addBirthday}
                onUpdateBirthday={updateBirthday}
                onDeleteBirthday={removeBirthday}
                calculateAge={calculateAge}
                onAddRecurringEvent={addEvent}
                onUpdateRecurringEvent={updateEvent}
                onDeleteRecurringEvent={removeEvent}
                calculateYears={calculateYears}
                suggestionsOnly={planning}
              />
              <div className="mt-6 hidden print:block">
                <CalendarLegend />
              </div>
            </div>

            <div className="lg:w-72 shrink-0 print:hidden">
              <HolidaySidebar
                showVacation={activeFilters.includes('vacation')}
                onlyVacation={planning}
                year={currentMonth.year}
                month={currentMonth.month}
              />
            </div>
          </div>
        )}

        {viewMode === 'year' && (
          <Suspense fallback={null}>
            <div>
              <YearView
                year={currentMonth.year}
                activeFilters={activeFilters}
                onMonthClick={handleYearMonthClick}
                onDateClick={handleYearDateClick}
                onSuggestionClick={handleSuggestionClick}
                suggestionsOnly={planning}
              />
              <div className="mt-6 hidden print:block">
                <CalendarLegend />
              </div>
            </div>
          </Suspense>
        )}

        {viewMode === 'week' && (
          <Suspense fallback={null}>
            <WeekView
              focusDate={focusDate}
              onDateChange={setFocusDate}
              activeFilters={activeFilters}
              notes={notes}
              modalNotes={personal.notes}
              birthdays={birthdays}
              recurringEvents={recurringEvents}
              onAddNote={addNote}
              onUpdateNote={updateNote}
              onDeleteNote={removeNote}
              onAddBirthday={addBirthday}
              onUpdateBirthday={updateBirthday}
              onDeleteBirthday={removeBirthday}
              calculateAge={calculateAge}
              onAddRecurringEvent={addEvent}
              onUpdateRecurringEvent={updateEvent}
              onDeleteRecurringEvent={removeEvent}
              calculateYears={calculateYears}
              suggestionsOnly={planning}
            />
          </Suspense>
        )}

        {viewMode === 'day' && (
          <Suspense fallback={null}>
            <DayView
              focusDate={focusDate}
              onDateChange={setFocusDate}
              activeFilters={activeFilters}
              notes={notes}
              birthdays={birthdays}
              recurringEvents={recurringEvents}
              onAddNote={addNote}
              onUpdateNote={updateNote}
              onDeleteNote={removeNote}
              onAddBirthday={addBirthday}
              onUpdateBirthday={updateBirthday}
              onDeleteBirthday={removeBirthday}
              calculateAge={calculateAge}
              onAddRecurringEvent={addEvent}
              onUpdateRecurringEvent={updateEvent}
              onDeleteRecurringEvent={removeEvent}
              calculateYears={calculateYears}
              suggestionsOnly={planning}
            />
          </Suspense>
        )}
        </PlanningLoader>
      </div>


      {/* Shared date modal */}
      <HolidayModal
        open={sharedModalOpen}
        onOpenChange={setSharedModalOpen}
        date={sharedDate}
        onDateChange={setSharedDate}
        holidays={sharedDate ? getHolidaysForDate(
          `${sharedDate.getFullYear()}-${String(sharedDate.getMonth() + 1).padStart(2, '0')}-${String(sharedDate.getDate()).padStart(2, '0')}`
        ) : []}
        notes={sharedDate ? personal.notes[`${sharedDate.getFullYear()}-${String(sharedDate.getMonth() + 1).padStart(2, '0')}-${String(sharedDate.getDate()).padStart(2, '0')}`] || [] : []}
        birthdays={sharedDate ? getBirthdaysForDateString(`${sharedDate.getFullYear()}-${String(sharedDate.getMonth() + 1).padStart(2, '0')}-${String(sharedDate.getDate()).padStart(2, '0')}`) : []}
        recurringEvents={sharedDate ? getEventsForDate(sharedDate.getMonth() + 1, sharedDate.getDate()) : []}
        onAddNote={addNote}
        onUpdateNote={updateNote}
        onDeleteNote={removeNote}
        onAddBirthday={addBirthday}
        onUpdateBirthday={updateBirthday}
        onDeleteBirthday={removeBirthday}
        calculateAge={calculateAge}
        onAddRecurringEvent={addEvent}
        onUpdateRecurringEvent={updateEvent}
        onDeleteRecurringEvent={removeEvent}
        calculateYears={calculateYears}
        planning={planning}
      />

      {/* Print preview modal */}
      {printPreviewOpen && (
        <PrintPreview
          open={printPreviewOpen}
          onOpenChange={setPrintPreviewOpen}
          year={currentMonth.year}
          month={currentMonth.month}
          activeFilters={activeFilters}
          notes={notes}
          mode={printPreviewMode}
        />
      )}
    </div>
  );
}
