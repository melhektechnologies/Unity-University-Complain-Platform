import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { COMPLAINT_STATUSES, STATUS_LABEL, type PublicComplaintStatus } from '@/lib/complaints/status';
import { STATUS_TONE } from './status-styles';

const SUMMARY_HINT: Record<PublicComplaintStatus, string> = {
  NEW: 'Awaiting first review',
  UNDER_REVIEW: 'Being worked on',
  RESOLVED: 'Issue addressed',
  CLOSED: 'Case completed',
};

function cellBorders(index: number): string {
  return cn(
    index % 2 === 0 && 'border-r',
    index === 1 && 'lg:border-r',
    index < 2 && 'border-b lg:border-b-0'
  );
}

export function StatusSummary({
  counts,
  activeStatus,
  hrefFor,
}: {
  counts: Record<PublicComplaintStatus, number>;
  activeStatus: PublicComplaintStatus | '';
  hrefFor: (status: PublicComplaintStatus | '') => string;
}) {
  const total = COMPLAINT_STATUSES.reduce((sum, status) => sum + counts[status], 0);

  return (
    <section
      aria-labelledby="case-flow-heading"
      className="overflow-hidden rounded-xl border border-cms-line bg-cms-surface shadow-[0_1px_2px_rgba(23,35,63,0.04)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-cms-line px-5 py-3">
        <h2 id="case-flow-heading" className="text-sm font-semibold text-cms-ink">
          Case flow
        </h2>
        <p className="text-xs text-cms-muted">
          {activeStatus ? 'Select the active stage again to clear the filter' : 'Select a stage to filter the inbox'}
        </p>
      </div>

      <ol className="grid grid-cols-2 lg:grid-cols-4">
        {COMPLAINT_STATUSES.map((status, index) => {
          const tone = STATUS_TONE[status];
          const isActive = activeStatus === status;
          const isLast = index === COMPLAINT_STATUSES.length - 1;
          return (
            <li key={status} className={cn('relative border-cms-line', cellBorders(index))}>
              <Link
                href={hrefFor(isActive ? '' : status)}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`${STATUS_LABEL[status]}: ${counts[status]} complaints${isActive ? ' (filter applied, select to clear)' : ''}`}
                className={cn(
                  'group relative flex h-full flex-col gap-4 px-5 py-4 transition-colors focus-visible:ring-inset focus-visible:ring-offset-0',
                  isActive ? tone.soft : 'hover:bg-cms-subtle/60'
                )}
              >
                <span
                  className={cn(
                    'absolute inset-x-0 top-0 h-[3px] transition-opacity',
                    tone.bar,
                    isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                  )}
                  aria-hidden="true"
                />
                <span className="flex items-center gap-2 text-[13px] font-medium text-cms-ink">
                  <span className={cn('size-2 rounded-full', tone.dot)} aria-hidden="true" />
                  {STATUS_LABEL[status]}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-3xl font-semibold leading-none tabular-nums tracking-tight text-cms-ink">
                    {counts[status]}
                  </span>
                  <span className="text-xs text-cms-muted">{SUMMARY_HINT[status]}</span>
                </span>
              </Link>
              {!isLast && (
                <span
                  className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 items-center justify-center rounded-full border border-cms-line bg-cms-surface text-cms-muted lg:inline-flex"
                  aria-hidden="true"
                >
                  <ChevronRight className="size-3" />
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="flex h-1.5 gap-px bg-cms-subtle" aria-hidden="true">
        {total > 0 &&
          COMPLAINT_STATUSES.map((status) =>
            counts[status] > 0 ? (
              <span
                key={status}
                className={cn('h-full', STATUS_TONE[status].bar)}
                style={{ width: `${(counts[status] / total) * 100}%` }}
              />
            ) : null
          )}
      </div>
    </section>
  );
}
