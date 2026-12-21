import Link from 'next/link';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { COMPLAINT_STATUSES, STATUS_LABEL, type PublicComplaintStatus } from '@/lib/complaints/status';
import { STATUS_TONE } from './status-styles';
import { UniversitySeal } from './university-seal';

const CAMPUS_TIME_ZONE = 'Africa/Addis_Ababa';

const STAGE_HINT: Record<PublicComplaintStatus, string> = {
  NEW: 'Awaiting first review',
  UNDER_REVIEW: 'Being worked on',
  RESOLVED: 'Issue addressed',
  CLOSED: 'Case completed',
};

function campusGreeting(now: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: CAMPUS_TIME_ZONE }).format(now)
  );
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function campusDate(now: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: CAMPUS_TIME_ZONE,
  }).format(now);
}

function headline(counts: Record<PublicComplaintStatus, number>): string {
  if (counts.NEW > 0) {
    return counts.NEW === 1
      ? 'One complaint is waiting for a first review.'
      : `${counts.NEW} complaints are waiting for a first review.`;
  }
  if (counts.UNDER_REVIEW > 0) {
    return `No new complaints. ${counts.UNDER_REVIEW} ${counts.UNDER_REVIEW === 1 ? 'case is' : 'cases are'} in progress.`;
  }
  return 'You are all caught up. There are no open cases.';
}

export function CommandBand({
  staffName,
  counts,
  allTotal,
  activeStatus,
  hrefFor,
  countsUnavailable,
}: {
  staffName: string;
  counts: Record<PublicComplaintStatus, number>;
  allTotal: number;
  activeStatus: PublicComplaintStatus | '';
  hrefFor: (status: PublicComplaintStatus | '') => string;
  countsUnavailable: boolean;
}) {
  const now = new Date();
  const firstName = staffName.trim().split(/\s+/)[0];
  const greeting = firstName ? `${campusGreeting(now)}, ${firstName}` : campusGreeting(now);
  const openCount = counts.NEW + counts.UNDER_REVIEW;

  return (
    <section
      aria-labelledby="command-heading"
      className="relative isolate overflow-hidden rounded-2xl bg-cms-deep text-cms-surface shadow-[0_24px_48px_-24px_rgba(32,31,86,0.55)]"
    >
      <UniversitySeal
        size={360}
        decorative
        className="pointer-events-none absolute -right-24 -top-28 -z-10 opacity-[0.07] ring-0 grayscale"
      />

      <div className="flex flex-col gap-8 p-5 sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cms-gold">{campusDate(now)}</p>
            <h1
              id="command-heading"
              className="text-balance font-display text-[28px] font-bold leading-tight tracking-tight sm:text-4xl"
            >
              {greeting}
            </h1>
            <p className="max-w-xl text-pretty text-base leading-relaxed text-cms-surface/70 sm:text-lg">
              {countsUnavailable ? 'Case counts are unavailable right now.' : headline(counts)}
            </p>
          </div>

          {!countsUnavailable && (
            <dl className="flex shrink-0 items-stretch gap-6">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-cms-surface/55">Open cases</dt>
                <dd className="font-display text-2xl font-bold tabular-nums leading-none">{openCount}</dd>
              </div>
              <span className="w-px bg-cms-surface/15" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-cms-surface/55">On record</dt>
                <dd className="font-display text-2xl font-bold tabular-nums leading-none text-cms-surface/80">
                  {allTotal}
                </dd>
              </div>
            </dl>
          )}
        </div>

        {!countsUnavailable && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              <h2 className="font-semibold uppercase tracking-[0.14em] text-cms-surface/55">Case pipeline</h2>
              {activeStatus ? (
                <Link
                  href={hrefFor('')}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-cms-gold hover:bg-cms-surface/10 focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear stage filter
                </Link>
              ) : (
                <p className="text-cms-surface/50">Select a stage to filter the inbox</p>
              )}
            </div>

            <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-cms-surface/10 ring-1 ring-cms-surface/10 lg:grid-cols-4">
              {COMPLAINT_STATUSES.map((status) => {
                const tone = STATUS_TONE[status];
                const isActive = activeStatus === status;
                const share = allTotal > 0 ? Math.round((counts[status] / allTotal) * 100) : 0;
                return (
                  <li key={status} className="flex">
                    <Link
                      href={hrefFor(isActive ? '' : status)}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={`${STATUS_LABEL[status]}: ${counts[status]} complaints${isActive ? ', filter applied, select to clear' : ''}`}
                      className={cn(
                        'group flex w-full flex-col gap-4 px-4 py-4 transition-colors focus-visible:ring-inset focus-visible:ring-cms-gold focus-visible:ring-offset-0 sm:px-5 sm:py-5',
                        isActive ? 'bg-cms-surface text-cms-ink' : 'bg-cms-deep hover:bg-[#2A2870]'
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[13px] font-medium">
                          <span className={cn('size-2 rounded-full', tone.dot)} aria-hidden="true" />
                          {STATUS_LABEL[status]}
                        </span>
                        <span
                          className={cn(
                            'text-xs tabular-nums',
                            isActive ? 'text-cms-muted' : 'text-cms-surface/45'
                          )}
                        >
                          {share}%
                        </span>
                      </span>
                      <span className="flex flex-col gap-1.5">
                        <span className="font-display text-4xl font-bold leading-none tabular-nums tracking-tight sm:text-[44px]">
                          {counts[status]}
                        </span>
                        <span className={cn('text-xs', isActive ? 'text-cms-muted' : 'text-cms-surface/55')}>
                          {STAGE_HINT[status]}
                        </span>
                      </span>
                      <span
                        className={cn('h-1 w-full overflow-hidden rounded-full', isActive ? 'bg-cms-subtle' : 'bg-cms-surface/10')}
                        aria-hidden="true"
                      >
                        <span className={cn('block h-full rounded-full', tone.bar)} style={{ width: `${share}%` }} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
