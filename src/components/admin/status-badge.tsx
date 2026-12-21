import { cn } from '@/lib/utils';
import { STATUS_LABEL, toPublicStatus } from '@/lib/complaints/status';
import { STATUS_TONE } from './status-styles';

export function StatusBadge({
  status,
  size = 'sm',
  className,
}: {
  status: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const publicStatus = toPublicStatus(status);
  const tone = STATUS_TONE[publicStatus];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-md border font-medium leading-none',
        size === 'sm' ? 'h-6 gap-1.5 px-2 text-xs' : 'h-7 gap-2 px-2.5 text-[13px]',
        tone.badge,
        className
      )}
    >
      <span className={cn('size-1.5 shrink-0 rounded-full', tone.dot)} aria-hidden="true" />
      {STATUS_LABEL[publicStatus]}
    </span>
  );
}
