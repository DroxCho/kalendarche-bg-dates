import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BULGARIAN_MONTHS, getMonthRange } from '@/data/bulgarianHolidays';
import { cn } from '@/lib/utils';

// English month names for translation
const ENGLISH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

interface MonthPaginatorProps {
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onGoToToday?: () => void;
  showTodayButton?: boolean;
  /** The heading shows only the year, for a whole-year view. */
  /** Shows a strip of years instead of months. */
  yearOnly?: boolean;
  /** Shows only the year in the heading. */
  yearHeading?: boolean;
}

export function MonthPaginator({ currentIndex, onIndexChange, onGoToToday, showTodayButton, yearOnly, yearHeading }: MonthPaginatorProps) {
  const { t, i18n } = useTranslation();
  const months = getMonthRange();
  const now = new Date();
  const currentMonth = months[currentIndex] ?? { year: now.getFullYear(), month: now.getMonth() };
  const isEnglish = i18n.language === 'en';
  const sliderRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const slider = sliderRef.current;
    const selected = selectedRef.current;
    if (!slider || !selected) return;
    const centerSelection = () => {
      const sliderBounds = slider.getBoundingClientRect();
      const selectedBounds = selected.getBoundingClientRect();
      slider.scrollTo({
        left: slider.scrollLeft + selectedBounds.left + selectedBounds.width / 2
          - sliderBounds.left - slider.clientWidth / 2,
        behavior: 'auto',
      });
    };
    centerSelection();
    const observer = new ResizeObserver(centerSelection);
    observer.observe(slider);
    return () => observer.disconnect();
  }, [currentIndex, isEnglish, yearOnly]);

  // Year view steps through years: the same month in the chosen year, or the nearest one in range.
  const years = [...new Set(months.map(m => m.year))];
  const indexForYear = (year: number) => {
    const same = months.findIndex(m => m.year === year && m.month === currentMonth.month);
    if (same !== -1) return same;
    const first = months.findIndex(m => m.year === year);
    return year < currentMonth.year ? months.map(m => m.year).lastIndexOf(year) : first;
  };
  const steps = yearOnly ? years.map(indexForYear) : months.map((_, index) => index);
  const position = yearOnly ? years.indexOf(currentMonth.year) : currentIndex;
  const goTo = (step: number) => {
    const index = steps[step];
    if (index !== undefined && index !== -1) onIndexChange(index);
  };
  const stepLabel = (step: number) => yearOnly
    ? String(years[step] ?? '')
    : `${getMonthName(months[step]?.month ?? 0).slice(0, 3)} ${String(months[step]?.year ?? '').slice(2)}`;

  const getMonthName = (monthIndex: number) => {
    return (isEnglish ? ENGLISH_MONTHS[monthIndex] : BULGARIAN_MONTHS[monthIndex]) ?? '';
  };

  const handlePrevious = () => {
    if (position > 0) goTo(position - 1);
  };

  const handleNext = () => {
    if (position < steps.length - 1) goTo(position + 1);
  };

  return (
    <div className="space-y-4 w-full">
      {/* Main navigation */}
      <div className="flex items-center justify-between print:justify-center">
        <div className="flex items-center gap-2 print:hidden">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            disabled={position <= 0}
            className="h-10 w-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-center min-w-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-semibold text-foreground print:text-black text-center">
            {yearHeading ? currentMonth.year : `${getMonthName(currentMonth.month)} ${currentMonth.year}`}
          </h2>

          {showTodayButton && onGoToToday && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onGoToToday}
              className="gap-1.5 print:hidden bg-emerald-100 text-emerald-700 border-2 border-emerald-700 hover:bg-emerald-200 hover:text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-400 dark:hover:bg-emerald-900/60"
            >
              <CalendarCheck className="h-4 w-4" />
              {t('calendar.today')}
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={position >= steps.length - 1}
            className="h-10 w-10"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Single-row month slider; spacers allow even boundary months to center. */}
      <div className="space-y-2 print:hidden">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label={yearOnly ? (isEnglish ? 'Previous year in slider' : 'Предишна година в слайдера') : (isEnglish ? 'Previous month in slider' : 'Предишен месец в слайдера')}
          onClick={handlePrevious}
          disabled={position <= 0}
          className="h-9 w-9 shrink-0 rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
      <div
        ref={sliderRef}
        role="region"
        aria-label={yearOnly ? (isEnglish ? 'Year selection' : 'Избор на година') : (isEnglish ? 'Month selection' : 'Избор на месец')}
        className="relative flex min-w-0 flex-1 flex-nowrap gap-1.5 overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <span className="shrink-0 w-[calc(50%-2.875rem)]" aria-hidden="true" />
        {steps.map((_, index) => (
          <button
            key={stepLabel(index)}
            ref={index === position ? selectedRef : undefined}
            aria-pressed={index === position}
            onClick={() => goTo(index)}
            className={cn(
              "w-20 shrink-0 whitespace-nowrap px-2 py-1 text-xs rounded-full transition-all duration-200",
              "hover:bg-secondary",
              index === position
                ? "bg-primary text-primary-foreground font-medium"
                : "bg-muted text-muted-foreground"
            )}
          >
            {stepLabel(index)}
          </button>
        ))}
        <span className="shrink-0 w-[calc(50%-2.875rem)]" aria-hidden="true" />
      </div>
        <Button
          variant="outline"
          size="icon"
          aria-label={yearOnly ? (isEnglish ? 'Next year in slider' : 'Следваща година в слайдера') : (isEnglish ? 'Next month in slider' : 'Следващ месец в слайдера')}
          onClick={handleNext}
          disabled={position >= steps.length - 1}
          className="h-9 w-9 shrink-0 rounded-full"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex w-full flex-col items-end">
        <div className="relative h-6 w-full min-w-0 rounded-full focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" aria-hidden="true">
            <span
              className="absolute top-0 h-1 w-8 rounded-full bg-primary/70 transition-[left,transform] duration-150 motion-reduce:transition-none"
              style={{
                left: `${position / Math.max(steps.length - 1, 1) * 100}%`,
                transform: `translateX(-${position / Math.max(steps.length - 1, 1) * 100}%)`,
              }}
            />
          </div>
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          step={1}
          value={position}
          onChange={(event) => goTo(Number(event.target.value))}
          aria-label={yearOnly ? (isEnglish ? 'Position in year selection' : 'Позиция в избора на година') : (isEnglish ? 'Position in month selection' : 'Позиция в избора на месец')}
          aria-valuetext={yearOnly ? String(currentMonth.year) : `${getMonthName(currentMonth.month)} ${currentMonth.year}`}
          className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
        />
        </div>
        <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground/70" aria-hidden="true">
          {position + 1} / {steps.length}
        </span>
      </div>
      </div>
    </div>
  );
}
