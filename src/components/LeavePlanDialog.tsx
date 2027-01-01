import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Palmtree, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { getAllHolidays, hasNonWorkingHoliday } from '@/data/bulgarianHolidays';
import { leaveBalanceFor } from '@/data/leaveBalance';
import { planLeave, type LeavePlan } from '@/data/leavePlan';
import { SCHOOL_BREAKS, SCHOOL_BREAKS_KNOWN_THROUGH } from '@/data/schoolHolidays';
import { useCurrentDate } from '@/hooks/useCurrentDate';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';
import { useLeaveBalance } from '@/hooks/useLeaveBalance';
import { LeavePlanPreview } from './LeavePlanPreview';
import { LeaveSummary } from './LeaveSummary';
import { SuggestedLeaveButton } from './SuggestedLeaveButton';

const green = 'bg-[hsl(var(--leave-plan))] text-white hover:bg-[hsl(var(--leave-plan))]/90';
const greenText = 'text-[hsl(var(--leave-plan))] dark:text-emerald-400';
const section = 'flex flex-col items-center gap-2 rounded-lg border border-[hsl(var(--leave-plan))]/35 bg-[hsl(var(--leave-plan))]/5 p-4 dark:border-emerald-400/35';
const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const wholeNumber = (value: string) => (/^\d{1,3}$/.test(value.trim()) ? Number(value) : null);

/** The yearly leave planner: how many days remain, how many to keep for summer, then the best holiday weeks. */
export function LeavePlanDialog({ year, years }: { year: number; years: number[] }) {
  const { t, i18n } = useTranslation();
  const today = useCurrentDate();
  const [open, setOpen] = useState(false);
  const [planYear, setPlanYear] = useState(year);
  const [remaining, setRemaining] = useState('20');
  const [summer, setSummer] = useState('0');
  const [school, setSchool] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<LeavePlan | null>(null);
  const holidays = useMemo(() => (open ? getAllHolidays() : []), [open]);
  const { balances, saveBalance } = useLeaveBalance();
  const events = useCustomEventsContext()?.customEvents ?? [];
  const usedIn = (target: number) => leaveBalanceFor(events, target, 0, hasNonWorkingHoliday).used;
  /** A saved balance fills the form: what is left of the year's paid leave and the days kept for summer. */
  const fill = (target: number) => {
    const saved = balances[target];
    if (!saved) return;
    setRemaining(String(Math.max(0, saved.total - usedIn(target))));
    setSummer(String(saved.summer));
  };
  const dayMonth = useMemo(
    () => new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'long', timeZone: 'UTC' }),
    [i18n.language],
  );
  const format = (date: string) => dayMonth.format(new Date(`${date}T00:00:00Z`));

  const openChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setPlanYear(year);
      fill(year);
      setPlan(null);
      setError(null);
    }
  };

  const calculate = (event: FormEvent) => {
    event.preventDefault();
    const days = wholeNumber(remaining);
    const kept = wholeNumber(summer);
    setPlan(null);
    if (days === null || kept === null) return setError(t('leavePlan.invalidNumber'));
    if (kept > days) return setError(t('leavePlan.summerTooMany'));
    setError(null);
    setPlan(planLeave(holidays, { year: planYear, remaining: days, summer: kept, from: dayKey(today), ...(school ? { school: SCHOOL_BREAKS } : {}) }));
    // The year's paid leave is what is still left plus what is already saved in the calendar.
    void saveBalance(planYear, { total: days + usedIn(planYear), summer: kept }).then((saved) => {
      if (!saved) toast.error(t('leavePlan.balanceSaveError'));
    });
  };

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button className={`h-auto min-h-10 gap-2 whitespace-normal px-5 font-medium ${green}`}>
          <Palmtree className="h-4 w-4 shrink-0" />
          {t('leavePlan.open')}
        </Button>
      </DialogTrigger>
      <DialogContent className={`max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-lg p-4 sm:p-6 ${greenText}`}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-center text-[20px]">
            <Palmtree className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t('leavePlan.open')}
          </DialogTitle>
          <DialogDescription className={`text-center ${greenText}`}>{t('leavePlan.intro')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={calculate} noValidate className="mt-2 flex flex-col items-center gap-5 text-center">
          <div className="grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
          <div className={section}>
            <Label htmlFor="leave-plan-year" className="text-lg font-semibold">{t('leavePlan.year')}</Label>
            <Select value={String(planYear)} onValueChange={(value) => { setPlanYear(Number(value)); fill(Number(value)); setPlan(null); }}>
              <SelectTrigger id="leave-plan-year" className={`w-28 bg-background ${greenText}`}><SelectValue /></SelectTrigger>
              <SelectContent>
                {years.map((option) => <SelectItem key={option} value={String(option)}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className={section}>
            <Label htmlFor="leave-plan-remaining" className="text-lg font-semibold">{t('leavePlan.remaining')}</Label>
            <Input
              id="leave-plan-remaining"
              type="number"
              inputMode="numeric"
              min={0}
              max={365}
              step={1}
              value={remaining}
              onChange={(e) => setRemaining(e.target.value)}
              aria-describedby="leave-plan-remaining-hint"
              className={`w-28 bg-background text-center ${greenText}`}
            />
            <p id="leave-plan-remaining-hint" className="text-sm italic opacity-80">{t('leavePlan.remainingHint')}</p>
          </div>
          </div>

          <div className="flex w-full flex-col items-center gap-2 rounded-lg border border-orange-300 bg-orange-50 p-4 text-orange-700 dark:border-orange-400/40 dark:bg-orange-950/30 dark:text-orange-300">
            <Label htmlFor="leave-plan-summer" className="flex items-center justify-center gap-2 text-lg font-semibold">
              <Sun className="h-5 w-5 shrink-0 text-orange-500 dark:text-orange-400" aria-hidden="true" />
              {t('leavePlan.summer')}
            </Label>
            <p id="leave-plan-summer-hint" className="text-sm italic opacity-80">{t('leavePlan.summerHint')}</p>
            <Input
              id="leave-plan-summer"
              type="number"
              inputMode="numeric"
              min={0}
              max={365}
              step={1}
              value={summer}
              onChange={(e) => setSummer(e.target.value)}
              aria-describedby="leave-plan-summer-hint"
              className="w-28 border-orange-300 bg-background text-center text-orange-700 focus-visible:ring-orange-400 dark:border-orange-400/40 dark:text-orange-300"
            />
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <Checkbox id="leave-plan-school" className="border-[hsl(var(--leave-plan))] data-[state=checked]:bg-[hsl(var(--leave-plan))] data-[state=checked]:text-white" checked={school} onCheckedChange={(checked) => { setSchool(checked === true); setPlan(null); }} />
              <Label htmlFor="leave-plan-school" className="text-base font-normal">{t('leavePlan.school')}</Label>
            </div>
            {school && `${planYear}-12-31` > SCHOOL_BREAKS_KNOWN_THROUGH && (
              <p className="text-xs opacity-80">{t('leavePlan.schoolUnknown')}</p>
            )}
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className={`min-h-10 px-8 font-semibold ${green}`}>{t('leavePlan.calculate')}</Button>
        </form>

        {plan && (
          <section aria-live="polite" data-testid="leave-plan-result" className="mt-2">
            <div className="mb-4"><LeaveSummary year={planYear} plan={plan} /></div>
            <h3 className="text-center text-lg font-semibold">{t('leavePlan.result', { year: planYear })}</h3>
            {plan.periods.length === 0 ? (
              <p className="mt-2 text-center text-sm opacity-80">{t('leavePlan.noPeriods')}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {plan.periods.map((period) => (
                  <li key={period.leaveDates.join()} data-variant={period.variant} className="rounded-md border border-[hsl(var(--holiday-vacation))]/40 bg-[hsl(var(--holiday-vacation))]/10 p-3">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {format(period.start)} – {format(period.finish)}
                      {period.variant && (
                        <span className="rounded-full border border-[hsl(var(--leave-plan))] px-2 py-0.5 text-xs font-normal dark:border-emerald-400">{t(period.variant === 'combined' ? 'leavePlan.variantCombined' : period.variant === 'bridge' ? 'leavePlan.variantBridge' : 'leavePlan.variantPart')}</span>
                      )}
                      {period.school && (
                        <span className="rounded-full bg-[hsl(var(--leave-plan))] px-2 py-0.5 text-xs font-normal text-white">{t('leavePlan.schoolBadge')}</span>
                      )}
                    </p>
                    <p className="text-sm opacity-80">
                      {t('leavePlan.period', { count: period.leaveDates.length, daysOff: period.daysOff })}
                    </p>
                    <p className="mt-1 text-sm">{t('leavePlan.leaveOn')} {period.leaveDates.map(format).join(', ')}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <SuggestedLeaveButton holiday={period.holiday} className="mt-0" />
                      <LeavePlanPreview period={period} label={`${format(period.start)} – ${format(period.finish)}`} plan={plan} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
