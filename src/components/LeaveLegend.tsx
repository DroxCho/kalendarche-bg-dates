import { useTranslation } from 'react-i18next';
import { Palmtree } from 'lucide-react';
import { cn } from '@/lib/utils';

const chip = 'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-white';

/** The "Легенда:" row of the leave-planning page; `dialog` puts it on a row of its own at the top of a dialog. */
export function LeaveLegend({ dialog = false }: { dialog?: boolean }) {
  const { t } = useTranslation();
  const id = (name: string) => (dialog ? `dialog-${name}` : name);
  const chips = (
    <>
      <span className="text-sm text-muted-foreground">{t('legend.label')}</span>
      <span
        data-testid={id('leave-planning-legend')}
        title={t('holidays.vacationHint')}
        className={cn(chip, 'border-[hsl(var(--holiday-vacation))] bg-[hsl(var(--holiday-vacation))]')}
      >
        <Palmtree className="h-3 w-3" />
        {t('legend.suggestedLeave')}
      </span>
      <span data-testid={id('saved-leave-legend')} className={cn(chip, 'border-green-500 bg-green-500')}>
        <Palmtree className="h-3 w-3" />
        {t('legend.savedLeave')}
      </span>
    </>
  );
  if (!dialog) return chips;
  return (
    <div data-testid="dialog-leave-legend" className="flex flex-wrap items-center justify-center gap-2 px-6 print:hidden">
      {chips}
    </div>
  );
}
