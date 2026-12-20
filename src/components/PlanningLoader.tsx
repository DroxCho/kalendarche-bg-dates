import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

/**
 * Shows a loading animation each time loadKey changes, then draws the calendar one
 * step later. Leave planning also shows it when the page first opens.
 */
export function PlanningLoader({ planning, loadKey, yearLayout, children }: {
  planning: boolean;
  loadKey: string;
  yearLayout: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const [readyKey, setReadyKey] = useState<string | null>(planning ? null : loadKey);
  useEffect(() => {
    const timer = window.setTimeout(() => setReadyKey(loadKey), 350);
    return () => window.clearTimeout(timer);
  }, [loadKey]);

  if (readyKey === loadKey) return <>{children}</>;

  return (
    <div role="status" data-testid={planning ? 'leave-planning-loading' : 'calendar-loading'}>
      <div className={`mb-3 flex items-center justify-center gap-2 text-sm ${planning ? 'text-[hsl(var(--holiday-vacation))]' : 'text-primary'}`}>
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
