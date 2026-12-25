import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-14',
        className
      )}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full border border-cms-line bg-cms-subtle text-cms-indigo',
          compact ? 'size-9' : 'size-12'
        )}
        aria-hidden="true"
      >
        <Icon className={compact ? 'size-4' : 'size-5'} />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className={cn('font-semibold text-cms-ink', compact ? 'text-[15px]' : 'text-lg')}>{title}</p>
        {description && (
          <p className="text-pretty text-[15px] leading-relaxed text-cms-muted">{description}</p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
