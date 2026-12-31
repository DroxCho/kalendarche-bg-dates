import { LeaveLegend } from './LeaveLegend';
import { Fragment } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Holiday, BULGARIAN_DAYS_FULL, BULGARIAN_MONTHS, getHolidaysForDate, hasNonWorkingHoliday } from '@/data/bulgarianHolidays';
import { suggestionsCovering } from '@/data/leaveDisplayRanges';
import { suggestionVariantBorder } from './customEventColors';
import { translateHolidayName, translateHolidayDescription } from '@/data/holidayTranslations';
import { cn } from '@/lib/utils';
import { Calendar, CalendarCheck, ChevronLeft, ChevronRight, Cross, Flag, Star, Leaf, Flower2, Palmtree } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NoteEditor } from './NoteEditor';
import { BirthdayEditor } from './BirthdayEditor';
import { RecurringEventEditor } from './RecurringEventEditor';
import { CalendarNote } from '@/hooks/useCalendarNotes';
import { Birthday } from '@/hooks/useBirthdays';
import { RecurringEvent, EventType, EventIcon, EventColor } from '@/hooks/useRecurringEvents';
import { ShareButtons } from './ShareButtons';
import { CustomEventEditor } from './CustomEventEditor';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';
import { useTranslation } from 'react-i18next';
import { useCurrentDate } from '@/hooks/useCurrentDate';
import { NamedayDetails } from './NamedayDetails';
import { FolkHolidayDetails } from './FolkHolidayDetails';
import { getFolkHolidayDetails } from '@/data/folkHolidayDetails';
import { DailyWish } from './DailyWish';
import { SuggestionActions } from './LeavePlanPreview';
import { isSuggestedLeaveFullySaved } from '@/data/suggestedLeave';

interface HolidayModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date | null;
  /** Moves the dialog to another day; without it the arrows beside the date are not shown. */
  onDateChange?: ((date: Date) => void) | undefined;
  holidays: Holiday[];
  notes: CalendarNote[];
  birthdays?: Birthday[] | undefined;
  recurringEvents?: RecurringEvent[] | undefined;
  onAddNote?: ((date: string, text: string) => void) | undefined;
  onUpdateNote?: ((date: string, noteId: string, text: string) => void) | undefined;
  onDeleteNote?: ((date: string, noteId: string) => void) | undefined;
  onAddBirthday?: ((name: string, month: number, day: number, year?: number) => void) | undefined;
  onUpdateBirthday?: ((id: string, name: string, month: number, day: number, year?: number) => void) | undefined;
  onDeleteBirthday?: ((id: string) => void) | undefined;
  calculateAge?: ((birthday: Birthday, currentYear: number) => number | null) | undefined;
  onAddRecurringEvent?: ((name: string, month: number, day: number, eventType: EventType, year?: number, icon?: EventIcon, color?: EventColor) => void) | undefined;
  onUpdateRecurringEvent?: ((id: string, name: string, month: number, day: number, eventType: EventType, year?: number, icon?: EventIcon, color?: EventColor) => void) | undefined;
  onDeleteRecurringEvent?: ((id: string) => void) | undefined;
  calculateYears?: ((event: RecurringEvent, currentYear: number) => number | null) | undefined;
  /** Leave planning: only the leave suggestion, Leave and Notes sections. */
  planning?: boolean;
}

/** Text color of a holiday section: the color of its icon. */
const holidayTextColor: Record<Holiday['type'], string> = {
  national: 'text-primary',
  orthodox: 'text-accent',
  nonworking: 'text-destructive',
  nameday: 'text-[hsl(var(--holiday-nameday))]',
  folk: 'text-orange-600',
  fasting: 'text-[hsl(var(--holiday-fasting))]',
  vacation: 'text-[hsl(var(--holiday-vacation))]',
};

const holidayDescriptions: Record<string, string> = {
  // National holidays
  'Нова година': 'Празник за началото на новата година. Българите празнуват с фойерверки, шампанско и семейни събирания.',
  'Ден на Освобождението': 'Национален празник в чест на освобождението на България от османско владичество след Руско-турската война (1877-1878).',
  'Ден на труда': 'Международен ден на труда, празнуван в цял свят в чест на работническото движение.',
  'Гергьовден - Ден на храбростта': 'Ден на Българската армия и празник на Свети Георги - покровител на овчарите и стадата.',
  'Ден на Светите братя Кирил и Методий, на българската азбука, просвета и култура и на славянската книжовност': 'Празник в чест на светите братя Кирил и Методий, създатели на славянската азбука.',
  'Ден на Съединението': 'Празник на Съединението на Княжество България с Източна Румелия през 1885 г.',
  'Ден на Независимостта': 'Празник на обявяването на независимостта на България от Османската империя през 1908 г.',
  'Ден на народните будители': 'Празник в чест на българските просветители, книжовници и революционери. Неприсъствен ден само за учебните заведения.',
  'Бъдни вечер': 'Вечерта преди Коледа, когато семейството се събира на постна вечеря с нечетен брой ястия.',
  'Коледа': 'Рождество Христово - един от най-големите християнски празници.',
  'Коледа (втори ден)': 'Втори ден на Коледа, продължение на празничните чествания.',
  
  // Orthodox holidays
  'Богоявление (Йордановден)': 'Празник на кръщението на Исус Христос. Традиционно свещеникът хвърля кръст в ледените води.',
  'Ивановден': 'Имен ден на всички с имена Иван, Йоан, Йоана, Яна и производните им.',
  'Св. Трифон Зарезан': 'Празник на лозарите и виното. Започва ритуалното подрязване на лозите.',
  'Благовещение': 'Празник на благата вест - архангел Гавраил известява Дева Мария за раждането на Исус.',
  'Разпети петък': 'Ден на разпъването на Исус Христос на кръста. Ден за размисъл и пост.',
  'Велика събота': 'Денят преди Великден, когато се очаква възкресението на Христос.',
  'Великден': 'Възкресение Христово - най-големият християнски празник. Боядисват се яйца и се приготвя козунак.',
  'Великден (втори ден)': 'Светли понеделник - продължение на великденските празници.',
  'Св. Константин и Елена': 'Празник на свети равноапостолни цар Константин и майка му Елена.',
  'Еньовден': 'Празник на лятното слънцестоене. Нощта срещу Еньовден е магическа.',
  'Св. Марина': 'Имен ден на Марина. Народът вярва, че светицата има власт над змиите.',
  'Успение Богородично': 'Голяма Богородица - един от най-почитаните православни празници.',
  'Кръстовден': 'Въздвижение на Честния Кръст Господен. Край на лятото според народните вярвания.',
  'Петковден': 'Имен ден на Петка, Параскева. Много почитан празник в България.',
  'Димитровден': 'Празник на Свети Димитър Солунски - покровител на българската държава.',
  'Архангеловден': 'Празник на архангелите Михаил и Гавраил.',
  'Въведение Богородично': 'Въвеждане на Пресвета Богородица в храма.',
  'Никулден': 'Празник на Свети Николай Чудотворец - покровител на рибарите и моряците.',
  
  // Name days
  'Васильовден': 'Имен ден на Васил, Василка и производните. Традиционно се прави баница със сурвачка.',
  'Антоновден': 'Имен ден на Антон, Антония и производните им имена.',
  'Атанасовден': 'Имен ден на Атанас, Наско, Начо и производните.',
  'Сретение Господне': 'Празник на представянето на Младенеца Исус в Йерусалимския храм.',
  'Симеоновден': 'Имен ден на Симеон и производните.',
  'Тодоровден': 'Имен ден на Теодор, Тодор, Божидар. Празник на конете.',
  'Цветница': 'Връбница - Вход Господен в Йерусалим. Празник на имената на цветя.',
  'Спасовден': 'Възнесение Господне - 40 дни след Великден.',
  'Петдесетница': 'Слизане на Светия Дух - 50 дни след Великден.',
  'Духовден': 'Ден на Светия Дух - денят след Петдесетница.',
  'Илинден': 'Имен ден на Илия, Илияна. Празник на Свети пророк Илия.',
  'Преображение Господне': 'Празник на преображението на Исус на планината Тавор.',
  'Обезглавяване на Йоан Кръстител': 'Ден за размисъл. Този ден се спазва строг пост.',
  'Рождество Богородично': 'Малка Богородица - рождението на Дева Мария.',
  'Андреевден': 'Имен ден на Андрей, Андрея и производните.',
  'Варвара': 'Имен ден на Варвара. Ден за правене на варено жито.',
  'Сава': 'Имен ден на Сава и производните.',
  'Игнажден': 'Имен ден на Игнат. Начало на коледните празници.',
  'Стефановден': 'Имен ден на Стефан, Стефка и производните.',
  
  // Folk feasts
  'Сурва (Сурвакане)': 'Новогодишен обичай - деца ходят по къщите и благославят за здраве и берекет.',
  'Бабинден': 'Празник на бабите акушерки и родилките. Възрастните жени се събират на веселие.',
  'Сирни Заговезни': 'Последният ден преди Великия пост, когато се яде сирене и млечни продукти.',
  'Лазаровден': 'Съботата преди Цветница. Момичетата лазаруват и пеят песни.',
  'Гергьовден': 'Празник на Свети Георги - покровител на овчарите, войниците и пролетта.',
  'Русалска неделя': 'Седмица след Петдесетница. Според вярванията русалките излизат.',
  'Петровден': 'Празник на светите апостоли Петър и Павел. Край на Петровския пост.',
  'Св. Седмочисленици': 'Празник на светите седмочисленици - ученици на Кирил и Методий.',
  'Зимен Свети Никола': 'Зимен Никулден - почитане на Свети Николай Мирликийски.',
  'Коледуване': 'Традиционен обичай на коледарските дружини.',
  
  // Fasting periods
  'Начало на Великия пост': 'Начало на 40-дневния пост преди Великден.',
  'Край на Великия пост': 'Последен ден от Великия пост преди Великден.',
  'Начало на Петров пост': 'Пост преди Петровден - продължителността варира всяка година.',
  'Край на Петров пост': 'Край на Петровия пост на Петровден.',
  'Начало на Богородичен пост': 'Начало на двуседмичния пост преди Успение Богородично.',
  'Край на Богородичен пост': 'Край на Богородичния пост на Голяма Богородица.',
  'Начало на Коледен пост': 'Начало на 40-дневния пост преди Коледа.',
  'Край на Коледен пост': 'Край на Коледния пост на Бъдни вечер.',
};

function getHolidayIcon(type: Holiday['type']) {
  switch (type) {
    case 'national':
      return <Flag className="h-5 w-5" />;
    case 'orthodox':
      return <Cross className="h-5 w-5" />;
    case 'nameday':
      return <Star className="h-5 w-5" />;
    case 'folk':
      return <Flower2 className="h-5 w-5" />;
    case 'vacation':
      return <Palmtree className="h-5 w-5" />;
    case 'fasting':
      return <Leaf className="h-5 w-5" />;
    default:
      return <Calendar className="h-5 w-5" />;
  }
}

function getHolidayTypeName(type: Holiday['type'], t: (key: string) => string): string {
  switch (type) {
    case 'national': return t('holidays.national');
    case 'orthodox': return t('holidays.orthodox');
    case 'nonworking': return t('holidays.nonworking');
    case 'nameday': return t('holidays.nameday');
    case 'folk': return t('holidays.folk');
    case 'fasting': return t('holidays.fasting');
    case 'vacation': return t('holidays.vacation');
    default: return t('holidays.holiday');
  }
}

const ENGLISH_DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ENGLISH_MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function HolidayModal({ 
  open, 
  onOpenChange, 
  date, 
  onDateChange,
  holidays, 
  notes, 
  birthdays = [],
  recurringEvents = [],
  onAddNote, 
  onUpdateNote, 
  onDeleteNote,
  onAddBirthday,
  onUpdateBirthday,
  onDeleteBirthday,
  calculateAge,
  onAddRecurringEvent,
  onUpdateRecurringEvent,
  onDeleteRecurringEvent,
  calculateYears,
  planning = false
}: HolidayModalProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const isEnglish = lang === 'en';
  const customEventsCtx = useCustomEventsContext();
  const today = useCurrentDate();

  if (!date) return null;

  const dayOfWeek = date.getDay();
  const dayIdx = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const dayName = isEnglish ? ENGLISH_DAYS_FULL[dayIdx] : BULGARIAN_DAYS_FULL[dayIdx];
  const monthName = isEnglish ? ENGLISH_MONTHS_FULL[date.getMonth()] : BULGARIAN_MONTHS[date.getMonth()];
  const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const leaveEvents = customEventsCtx?.getCustomEventsForDate(dateString) ?? [];
  // Saved leave on a day that would otherwise be worked: the date turns leave green with a palm in front.
  const onLeave = leaveEvents.length > 0 && dayIdx < 5 && !hasNonWorkingHoliday(dateString);
  // A suggestion is stored on its leave dates only; offer it on every day of its break, the long one before its shorter variants.
  const suggestions = suggestionsCovering(dateString, getHolidaysForDate);
  const hasVariants = suggestions.some(holiday => (holiday.vacationVariant ?? 0) > 0);
  const visibleHolidays = planning
    ? suggestions
    : [...holidays.filter(holiday => holiday.type !== 'vacation'), ...suggestions].filter(holiday => !isSuggestedLeaveFullySaved(holiday, customEventsCtx?.customEvents ?? []));
  const leaveFirst = leaveEvents.length > 0;
  // Leave suggestions come first; saved leave follows them, then the holidays of the day.
  const shownSuggestions = visibleHolidays.filter(holiday => holiday.type === 'vacation');
  const orderedHolidays = [...shownSuggestions, ...visibleHolidays.filter(holiday => holiday.type !== 'vacation')];
  // The calendar covers December 2025 to January 2028; the arrows stop at its edges.
  const neighbour = (delta: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  const canStep = (delta: number) => {
    const next = neighbour(delta);
    return next >= new Date(2025, 11, 1) && next <= new Date(2028, 0, 31);
  };
  const step = (delta: number) => { if (canStep(delta)) onDateChange?.(neighbour(delta)); };
  // Today sits between the arrows, on the side that leads towards it: after the left arrow or before the right one.
  const todayOffset = today.getTime() - new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const todayButton = (
    <Button variant="secondary" size="sm" data-testid="dialog-today" onClick={() => onDateChange?.(today)} className="h-10 shrink-0 gap-1.5 bg-emerald-100 text-emerald-700 border-2 border-emerald-700 hover:bg-emerald-200 hover:text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-400 dark:hover:bg-emerald-900/60">
      <CalendarCheck className="h-4 w-4" />
      {t('calendar.today')}
    </Button>
  );
  const leaveEditor = customEventsCtx ? (
    <CustomEventEditor
      compact
      date={dateString}
      events={leaveEvents}
      onAdd={customEventsCtx.addCustomEvent}
      onUpdate={customEventsCtx.updateCustomEvent}
      onDelete={customEventsCtx.deleteCustomEvent}
    />
  ) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="date-dialog w-[calc(100%-1.5rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-lg p-4 sm:p-6">
        {planning ? <LeaveLegend dialog /> : <DailyWish language={lang} />}
        <DialogHeader className="items-center sm:text-center">
          <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
            <div className="flex items-center justify-end gap-2">
            {onDateChange && (
              <Button variant="outline" size="icon" aria-label={t('calendar.previousDay')} disabled={!canStep(-1)} onClick={() => step(-1)} className="h-10 w-10 shrink-0">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            )}
            {onDateChange && todayOffset < 0 && todayButton}
            </div>
            <DialogTitle data-testid="dialog-date" data-on-leave={onLeave} className={cn("date-dialog-heading flex items-center gap-2 text-sm", onLeave && "text-green-600 dark:text-green-400")}>
              {onLeave ? <Palmtree className="h-5 w-5" /> : <Calendar className="h-5 w-5 text-primary" />}
              {date.getDate()} {monthName} {date.getFullYear()}
            </DialogTitle>
            <div className="flex items-center justify-start gap-2">
            {onDateChange && todayOffset > 0 && todayButton}
            {onDateChange && (
              <Button variant="outline" size="icon" aria-label={t('calendar.nextDay')} disabled={!canStep(1)} onClick={() => step(1)} className="h-10 w-10 shrink-0">
                <ChevronRight className="h-5 w-5" />
              </Button>
            )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{dayName}</p>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          {leaveFirst && shownSuggestions.length === 0 && leaveEditor}
          {visibleHolidays.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              {t(planning ? 'holidays.noLeaveSuggestion' : 'holidays.noHolidays')}
            </p>
          ) : (
            orderedHolidays.map((holiday, index) => (
              <Fragment key={index}>
              {leaveFirst && shownSuggestions.length > 0 && index === shownSuggestions.length && leaveEditor}
              <div
                className={cn(
                  "p-4 rounded-lg border",
                  holiday.type === 'national' && "border-primary/30 bg-primary/5",
                  holiday.type === 'orthodox' && "border-accent/30 bg-accent/5",
                  holiday.type === 'nonworking' && "border-destructive/30 bg-destructive/5",
                  holiday.type === 'nameday' && "border-[hsl(var(--holiday-nameday))]/30 bg-[hsl(var(--holiday-nameday))]/5",
                  holiday.type === 'folk' && "border-orange-500/30 bg-orange-500/5",
                  holiday.type === 'fasting' && "border-[hsl(var(--holiday-fasting))]/30 bg-[hsl(var(--holiday-fasting))]/5",
                  holiday.type === 'vacation' && "border-[hsl(var(--holiday-vacation))]/30 bg-[hsl(var(--holiday-vacation))]/5",
                  holiday.type === 'vacation' && suggestionVariantBorder(holiday.vacationVariant)
                )}
                {...(holiday.type === 'vacation' ? { 'data-testid': 'dialog-suggestion', 'data-variant': holiday.vacationVariant ?? 0 } : {})}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2 rounded-full shrink-0",
                    holiday.type === 'national' && "bg-primary/10 text-primary",
                    holiday.type === 'orthodox' && "bg-accent/10 text-accent",
                    holiday.type === 'nonworking' && "bg-destructive/10 text-destructive",
                    holiday.type === 'nameday' && "bg-[hsl(var(--holiday-nameday))]/10 text-[hsl(var(--holiday-nameday))]",
                    holiday.type === 'folk' && "bg-orange-500/10 text-orange-600",
                    holiday.type === 'fasting' && "bg-[hsl(var(--holiday-fasting))]/10 text-[hsl(var(--holiday-fasting))]",
                    holiday.type === 'vacation' && "bg-[hsl(var(--holiday-vacation))]/10 text-[hsl(var(--holiday-vacation))]"
                  )}>
                    {getHolidayIcon(holiday.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={cn(
                      "font-semibold",
                      holiday.type === 'national' && "text-primary",
                      holiday.type === 'orthodox' && "text-accent",
                      holiday.type === 'nonworking' && "text-destructive",
                      holiday.type === 'nameday' && "text-[hsl(var(--holiday-nameday))]",
                      holiday.type === 'folk' && "text-orange-600",
                      holiday.type === 'fasting' && "text-[hsl(var(--holiday-fasting))]",
                      holiday.type === 'vacation' && "text-[hsl(var(--holiday-vacation))]"
                    )}>{translateHolidayName(holiday.name, lang)}</h3>
                    <span className={cn(
                      "inline-block text-xs px-2 py-0.5 rounded-full mt-1",
                      holiday.type === 'national' && "bg-primary/20 text-primary",
                      holiday.type === 'orthodox' && "bg-accent/20 text-accent",
                      holiday.type === 'nonworking' && "bg-destructive/20 text-destructive",
                      holiday.type === 'nameday' && "bg-[hsl(var(--holiday-nameday))]/20 text-[hsl(var(--holiday-nameday))]",
                      holiday.type === 'folk' && "bg-orange-500/20 text-orange-700",
                      holiday.type === 'fasting' && "bg-[hsl(var(--holiday-fasting))]/20 text-[hsl(var(--holiday-fasting))]",
                      holiday.type === 'vacation' && "bg-[hsl(var(--holiday-vacation))]/20 text-[hsl(var(--holiday-vacation))]"
                    )}>
                      {getHolidayTypeName(holiday.type, t)}
                    </span>
                    {holiday.type === 'vacation' && hasVariants && (
                      <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-[hsl(var(--holiday-vacation))]/20 text-[hsl(var(--holiday-vacation))]">
                        {t(holiday.vacationBridge ? 'leavePlan.variantBridge' : (holiday.vacationVariant ?? 0) > 0 ? 'leavePlan.variantPart' : 'leavePlan.variantCombined')}
                      </span>
                    )}
                    {(() => {
                      if (holiday.type === 'folk' && getFolkHolidayDetails(holiday.name)) return null;
                      const desc = holiday.type === 'vacation' ? (lang === 'en' ? holiday.descriptionEn : holiday.description) : holiday.description ? undefined : translateHolidayDescription(holiday.name, lang, holidayDescriptions);
                      return desc ? (
                        <p className={cn("text-sm mt-2 leading-relaxed", holidayTextColor[holiday.type])}>
                          {desc}
                        </p>
                      ) : null;
                    })()}
                    <NamedayDetails holiday={holiday} language={lang} textClassName={holidayTextColor[holiday.type]} />
                    {holiday.type === 'folk' && <FolkHolidayDetails name={holiday.name} language={lang} textClassName={holidayTextColor[holiday.type]} />}
                    {holiday.type === 'vacation' && <SuggestionActions holiday={holiday} />}
                  </div>
                </div>
              </div>
              </Fragment>
            ))
          )}
          {leaveFirst && shownSuggestions.length > 0 && orderedHolidays.length === shownSuggestions.length && leaveEditor}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {onAddNote && onUpdateNote && onDeleteNote && (
          <NoteEditor
            compact
            date={dateString}
            notes={notes}
            onAdd={onAddNote}
            onUpdate={onUpdateNote}
            onDelete={onDeleteNote}
          />
        )}

        {!planning && onAddBirthday && onUpdateBirthday && onDeleteBirthday && calculateAge && (
          <BirthdayEditor
            compact
            date={dateString}
            birthdays={birthdays}
            onAdd={onAddBirthday}
            onUpdate={onUpdateBirthday}
            onDelete={onDeleteBirthday}
            currentYear={date.getFullYear()}
            calculateAge={calculateAge}
          />
        )}

        {!planning && onAddRecurringEvent && onUpdateRecurringEvent && onDeleteRecurringEvent && calculateYears && (
          <RecurringEventEditor
            compact
            date={dateString}
            events={recurringEvents}
            onAdd={onAddRecurringEvent}
            onUpdate={onUpdateRecurringEvent}
            onDelete={onDeleteRecurringEvent}
            currentYear={date.getFullYear()}
            calculateYears={calculateYears}
          />
        )}

        {!leaveFirst && leaveEditor}

        </div>

        {!planning && <ShareButtons date={date} holidays={holidays} />}
      </DialogContent>
    </Dialog>
  );
}
