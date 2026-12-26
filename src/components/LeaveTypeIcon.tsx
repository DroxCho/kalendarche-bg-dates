import { Cross, Palmtree } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LeaveType } from '@/hooks/useCustomEvents';

/**
 * Icon in front of a leave bar's title: a purple hospital cross for sick leave, a red palm for unpaid
 * leave, the plain palm otherwise. The coloured ones sit on a white backing so they stay readable on the green bar.
 */
export function LeaveTypeIcon({ type = 'paid', className }: { type?: LeaveType | undefined; className?: string }) {
  if (type === 'sick') return <Cross data-testid="leave-bar-icon" data-icon="cross" className={cn('shrink-0 rounded-[2px] bg-white text-purple-600', className)} />;
  return <Palmtree data-testid="leave-bar-icon" data-icon="palm" className={cn('shrink-0', type === 'unpaid' && 'rounded-[2px] bg-white text-red-600', className)} />;
}
