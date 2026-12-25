import Link from 'next/link';
import { cn } from '@/lib/utils';
import { COMPLAINT_STATUSES, STATUS_LABEL, type PublicComplaintStatus } from '@/lib/complaints/status';

function inboxSummary(counts: Record<PublicComplaintStatus, number>): string {
  if (counts.NEW === 1) return '1 complaint needs a first review.';
  if (counts.NEW > 1) return counts.NEW + ' complaints need a first review.';
  if (counts.UNDER_REVIEW === 1) return '1 complaint is being reviewed.';
  if (counts.UNDER_REVIEW > 1) return counts.UNDER_REVIEW + ' complaints are being reviewed.';
  return 'There are no complaints waiting for review.';
}

export function InboxHeading({
  staffName,
  counts,
  countsUnavailable,
}: {
  staffName: string;
  counts: Record<PublicComplaintStatus, number>;
  countsUnavailable: boolean;
}) {
  const firstName = staffName.trim().split(/\s+/)[0];
  return (
    <header className="flex flex-col gap-1.5">
      <p className="text-sm font-semibold text-cms-indigo">Student Affairs</p>
      <h1 className="font-display text-3xl font-bold tracking-tight text-cms-ink sm:text-4xl">
        Complaint inbox
      </h1>
      <p className="text-base leading-relaxed text-cms-muted">
        {countsUnavailable
          ? 'Complaint counts are temporarily unavailable.'
          : (firstName ? 'Welcome, ' + firstName + '. ' : '') + inboxSummary(counts)}
      </p>
    </header>
  );
}

export function StatusFilters({
  counts,
  allTotal,
  activeStatus,
  hrefFor,
  countsUnavailable,
}: {
  counts: Record<PublicComplaintStatus, number>;
  allTotal: number;
  activeStatus: PublicComplaintStatus | '';
  hrefFor: (status: PublicComplaintStatus | '') => string;
  countsUnavailable: boolean;
}) {
  const statuses: Array<PublicComplaintStatus | ''> = ['', ...COMPLAINT_STATUSES];
  return (
    <nav aria-label="Filter complaints by status" className="border-b border-cms-line px-4 sm:px-5">
      <ul className="flex flex-wrap items-center gap-x-1 gap-y-0 sm:gap-x-3">
        {statuses.map((status) => {
          const active = status === activeStatus;
          const label = status ? STATUS_LABEL[status] : 'All complaints';
          const count = status ? counts[status] : allTotal;
          return (
            <li key={status || 'all'}>
              <Link
                href={hrefFor(status)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-12 items-center gap-2 whitespace-nowrap border-b-[3px] px-2 text-[15px] font-medium transition-colors sm:px-3',
                  active
                    ? 'border-cms-indigo text-cms-indigo'
                    : 'border-transparent text-cms-muted hover:border-cms-line hover:text-cms-ink'
                )}
              >
                {label}
                {!countsUnavailable && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[13px] tabular-nums',
                      active ? 'bg-cms-indigo/10 text-cms-indigo' : 'bg-cms-subtle text-cms-muted'
                    )}
                  >
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
