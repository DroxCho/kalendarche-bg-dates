import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

/**
 * Leave planning: shows a loading animation when the page first opens and each time
 * the year or the view changes, then draws the calendar one step later.
 */
export function PlanningLoader({ enabled, loadKey, yearLayout, children }: {
  enabled: boolean;
  loadKey: string;
  yearLayout: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const [readyKey, setReadyKey] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return undefined;
    const timer = window.setTimeout(() => setReadyKey(loadKey), 350);
    return () => window.clearTimeout(timer);
  }, [enabled, loadKey]);

  if (!enabled || readyKey === loadKey) return <>{children}</>;

  return (
    <div role="status" data-testid="leave-planning-loading">
      <div className="mb-3 flex items-center justify-center gap-2 text-sm text-[hsl(var(--holiday-vacation))]">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('app.loading')}
      </div>
      {yearLayout ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 12 }, (_, month) => (
            <div key={month} className="h-[246px] animate-pulse rounded-lg border border-border bg-muted" />
          ))}
        </div>
      ) : (
        <div className="h-[480px] animate-pulse rounded-lg border border-border bg-muted" />
      )}
    </div>
  );
}
