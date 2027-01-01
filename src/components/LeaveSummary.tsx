import { useTranslation } from 'react-i18next';
import { hasNonWorkingHoliday } from '@/data/bulgarianHolidays';
import { leaveBalanceFor } from '@/data/leaveBalance';
import { useCustomEventsContext } from '@/hooks/useCustomEventsContext';
import { useLeaveBalance } from '@/hooks/useLeaveBalance';

export interface LeavePlanTotals {
  used: number;
  summer: number;
  left: number;
}

/** The days of the yearly plan and, once a balance is saved, the paid leave used and left for that year. */
export function LeaveSummary({ year, plan }: { year: number; plan?: LeavePlanTotals | null }) {
  const { t } = useTranslation();
  const { balances } = useLeaveBalance();
  const events = useCustomEventsContext()?.customEvents ?? [];
  const saved = balances[year];
  const balance = saved ? leaveBalanceFor(events, year, saved.total, hasNonWorkingHoliday) : null;
  if (!plan && !balance) return null;
  const summer = plan?.summer ?? saved?.summer ?? 0;

  return (
    <div data-testid="leave-plan-summary" className="rounded-lg border border-[hsl(var(--leave-plan))]/35 bg-[hsl(var(--leave-plan))]/5 p-4 text-center text-sm text-[hsl(var(--leave-plan))] dark:border-emerald-400/35 dark:text-emerald-400">
      {plan ? (
        <p>
          {t('leavePlan.summaryUsed')} <strong className="font-bold">{plan.used}</strong>
          {' · '}
          {t('leavePlan.summarySummer')} <strong className="font-bold">{summer}</strong>
          {' · '}
          <strong className="font-bold">{t('leavePlan.summaryLeft')} {plan.left}</strong>
        </p>
      ) : null}
      {balance && (
        <p data-testid="leave-balance" className={plan ? 'mt-1' : undefined}>
          {t('leavePlan.balanceTotal', { year })} <strong className="font-bold">{balance.total}</strong>
          {' · '}
          {t('leavePlan.balanceUsed')} <strong className="font-bold">{balance.used}</strong>
          {' · '}
          <strong className="font-bold">{t('leavePlan.balanceLeft')} {balance.left}</strong>
          {!plan && <>{' · '}{t('leavePlan.summarySummer')} <strong className="font-bold">{summer}</strong></>}
        </p>
      )}
    </div>
  );
}
