import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const STORAGE_KEY = 'bulgarian-calendar-leave-balance';

/** The paid leave a person has for one year and how much of it they keep for summer. */
export interface LeaveBalance {
  total: number;
  summer: number;
}
type Balances = Record<number, LeaveBalance>;

// One store for every dialog on the page, so a number saved in the planner shows in each preview at once.
const EMPTY: Balances = {};
let owner: string | null | undefined;
let balances: Balances = EMPTY;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const set = (next: Balances) => {
  balances = next;
  for (const listener of listeners) listener();
};
const readLocal = (): Balances => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Balances;
  } catch {
    return EMPTY;
  }
};

/** Saved in the account for signed-in people and in this browser for guests. */
export function useLeaveBalance() {
  const { user, loading } = useAuth();
  const id = user?.id ?? null;
  const all = useSyncExternalStore(subscribe, () => balances, () => EMPTY);

  useEffect(() => {
    if (loading || owner === id) return;
    owner = id;
    if (!id) return set(readLocal());
    set(EMPTY);
    void supabase.from('leave_balances').select('year, total_days, summer_days').then(({ data, error }) => {
      if (error || !data || owner !== id) return;
      set(Object.fromEntries(data.map(row => [row.year, { total: row.total_days, summer: row.summer_days }])));
    });
  }, [id, loading]);

  const saveBalance = useCallback(async (year: number, balance: LeaveBalance): Promise<boolean> => {
    const next = { ...balances, [year]: balance };
    if (id) {
      const { error } = await supabase.from('leave_balances')
        .upsert({ user_id: id, year, total_days: balance.total, summer_days: balance.summer }, { onConflict: 'user_id,year' });
      if (error) return false;
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        return false;
      }
    }
    set(next);
    return true;
  }, [id]);

  return { balances: all, saveBalance, signedIn: Boolean(id) };
}
