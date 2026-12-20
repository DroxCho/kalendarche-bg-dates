import { useState, useCallback, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Grid3X3, CalendarRange, Sun, Palmtree } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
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

const ALL_HOLIDAY_TYPES: HolidayType[] = ['national', 'orthodox', 'nameday', 'folk', 'fasting', 'vacation'];

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

interface BulgarianCalendarProps {
  viewMode: CalendarViewMode;
  setViewMode: (mode: CalendarViewMode) => void;
}


export function BulgarianCalendar({ viewMode, setViewMode }: BulgarianCalendarProps) {
  const { t } = useTranslation();
  const months = useMemo(() => getMonthRange(), []);
  const currentDate = useCurrentDate();
  const [currentIndex, setCurrentIndex] = useState(() => {
    const now = new Date();
    const idx = months.findIndex(m => m.year === now.getFullYear() && m.month === now.getMonth());
    return idx >= 0 ? idx : 0;
  });
  const [activeFilters, setActiveFilters] = useState<HolidayType[]>(ALL_HOLIDAY_TYPES);
  const [focusDate, setFocusDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [printAll, setPrintAll] = useState(false);
  const [sharedDate, setSharedDate] = useState<Date | null>(() => getCalendarOpeningDate(parseUrlDate()));
  const [sharedModalOpen, setSharedModalOpen] = useState(true);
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
  
  const { notes, addNote, updateNote, removeNote, moveNote } = useCalendarNotes(handleNotesImport);
  const { birthdays, addBirthday, updateBirthday, removeBirthday, getBirthdaysForDateString, calculateAge } = useBirthdays(handleBirthdaysImport);
  const { events: recurringEvents, addEvent, updateEvent, removeEvent, getEventsForDate, calculateYears } = useRecurringEvents(handleEventsImport);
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
      <div className="print:hidden">
        <HolidaySearch onSelectDate={handleSearchDateSelect} />
      </div>
      
      {(viewMode === 'month' || viewMode === 'year') && (
        <div className={`${printAll ? 'print:hidden' : ''}`}>
          <MonthPaginator
            currentIndex={currentIndex}
            onIndexChange={setCurrentIndex}
            onGoToToday={handleGoToToday}
            showTodayButton={(!isViewingCurrentMonth || viewMode === 'year') && todayMonthIndex !== -1}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
        {([
          { mode: 'day' as const, icon: <Sun className="w-3 h-3" />, label: t('calendar.day', 'Ден') },
          { mode: 'week' as const, icon: <CalendarRange className="w-3 h-3" />, label: t('calendar.week', 'Седмица') },
          { mode: 'month' as const, icon: <CalendarDays className="w-3 h-3" />, label: t('calendar.month', 'Месец') },
          { mode: 'year' as const, icon: <Grid3X3 className="w-3 h-3" />, label: t('calendar.year', 'Година') },
        ]).map(({ mode, icon, label }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full transition-all duration-200 border",
              viewMode === mode
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border hover:bg-secondary hover:text-foreground"
            )}
          >
            {icon}
            {label}
          </button>
        ))}
        <Link
          to="/leave-planning"
          search={{ year: currentMonth.year }}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full transition-all duration-200 border bg-[hsl(var(--holiday-vacation))] text-white border-[hsl(var(--holiday-vacation))] hover:opacity-90"
        >
          <Palmtree className="w-3 h-3" />
          {t('holidays.leavePlanning')}
        </Link>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <HolidayFilter
          activeFilters={activeFilters}
          onFilterChange={setActiveFilters}
        />
      </div>

      {/* Print all calendar - only visible when printing all */}
      {printAll && (
        <PrintAllCalendar activeFilters={activeFilters} notes={notes} />
      )}

      {/* Regular view - hidden when printing all */}
      <div className={printAll ? 'print:hidden' : ''}>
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
                onMoveNote={moveNote}
                onAddBirthday={addBirthday}
                onUpdateBirthday={updateBirthday}
                onDeleteBirthday={removeBirthday}
                calculateAge={calculateAge}
                onAddRecurringEvent={addEvent}
                onUpdateRecurringEvent={updateEvent}
                onDeleteRecurringEvent={removeEvent}
                calculateYears={calculateYears}
              />
              <div className="mt-6 hidden print:block">
                <CalendarLegend />
              </div>
            </div>

            <div className="lg:w-72 shrink-0 print:hidden">
              <HolidaySidebar
                showVacation={activeFilters.includes('vacation')}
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
            />
          </Suspense>
        )}
      </div>


      {/* Shared date modal */}
      <HolidayModal
        open={sharedModalOpen}
        onOpenChange={setSharedModalOpen}
        date={sharedDate}
        holidays={sharedDate ? getHolidaysForDate(
          `${sharedDate.getFullYear()}-${String(sharedDate.getMonth() + 1).padStart(2, '0')}-${String(sharedDate.getDate()).padStart(2, '0')}`
        ) : []}
        notes={sharedDate ? notes[`${sharedDate.getFullYear()}-${String(sharedDate.getMonth() + 1).padStart(2, '0')}-${String(sharedDate.getDate()).padStart(2, '0')}`] || [] : []}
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
