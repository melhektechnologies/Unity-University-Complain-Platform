import Link from 'next/link';
import { AlertCircle, ChevronLeft, ChevronRight, Inbox, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_LABEL, type PublicComplaintStatus } from '@/lib/complaints/status';
import { CommandBand } from './command-band';
import { QueueFilters, type ActiveFilter } from './queue-filters';
import { ComplaintQueue, type QueueItem } from './complaint-queue';
import { EmptyState } from './empty-state';

export type InboxPagination = {
  page: number;
  totalPages: number;
  previousHref: string | null;
  nextHref: string | null;
};

export type InboxViewProps = {
  staffName: string;
  statusCounts: Record<PublicComplaintStatus, number>;
  allTotal: number;
  activeStatus: PublicComplaintStatus | '';
  hrefFor: (status: PublicComplaintStatus | '') => string;
  queryText: string;
  categoryId: string;
  categories: Array<{ id: string; name: string }>;
  activeFilters: ActiveFilter[];
  items: QueueItem[];
  hasError: boolean;
  isFiltered: boolean;
  shownTotal: number;
  rangeStart: number;
  rangeEnd: number;
  pagination: InboxPagination | null;
  retryHref: string;
};

export function InboxView({
  staffName,
  statusCounts,
  allTotal,
  activeStatus,
  hrefFor,
  queryText,
  categoryId,
  categories,
  activeFilters,
  items,
  hasError,
  isFiltered,
  shownTotal,
  rangeStart,
  rangeEnd,
  pagination,
  retryHref,
}: InboxViewProps) {
  return (
    <div className="flex flex-col gap-6">
      <CommandBand
        staffName={staffName}
        counts={statusCounts}
        allTotal={allTotal}
        activeStatus={activeStatus}
        hrefFor={hrefFor}
        countsUnavailable={hasError}
      />

      <section
        aria-labelledby="queue-heading"
        className="overflow-hidden rounded-2xl border border-cms-line bg-cms-surface shadow-[0_1px_3px_rgba(23,35,63,0.06)]"
      >
        <div className="flex items-end justify-between gap-3 px-4 pt-5 sm:px-5">
          <div className="flex flex-col gap-0.5">
            <h2 id="queue-heading" className="font-display text-lg font-bold tracking-tight text-cms-ink">
              {activeStatus ? `${STATUS_LABEL[activeStatus]} complaints` : 'Complaint inbox'}
            </h2>
            <p className="text-sm text-cms-muted">Open a case to review it, update its status, or message the student.</p>
          </div>
        </div>
        <QueueFilters
          queryText={queryText}
          categoryId={categoryId}
          activeStatus={activeStatus}
          categories={categories}
          activeFilters={activeFilters}
        />

        {hasError && (
          <div className="p-4 sm:p-5">
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <p className="font-medium">The inbox could not be loaded.</p>
                  <p className="text-red-700">Check your connection and try again shortly.</p>
                </div>
              </div>
              <Link
                href={retryHref}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-red-300 bg-cms-surface px-3 font-medium text-red-800 hover:bg-red-100"
              >
                Try again
              </Link>
            </div>
          </div>
        )}

        {!hasError && items.length === 0 &&
          (isFiltered ? (
            <EmptyState
              icon={SearchX}
              title="No complaints match these filters"
              description="Try a different tracking reference, an exact student ID, or another category."
              action={
                <Link
                  href="/admin/dashboard"
                  className="inline-flex h-9 items-center rounded-lg border border-cms-line bg-cms-surface px-3 text-sm font-medium text-cms-ink transition-colors hover:border-cms-indigo/40 hover:text-cms-indigo"
                >
                  Clear filters
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={Inbox}
              title="The inbox is clear"
              description="New complaints submitted by students will appear here as soon as they arrive."
            />
          ))}

        {!hasError && items.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-cms-line bg-cms-canvas/60 px-4 py-2 text-xs text-cms-muted sm:px-5">
              <p aria-live="polite">
                Showing{' '}
                <span className="font-medium tabular-nums text-cms-ink">
                  {rangeStart}–{rangeEnd}
                </span>{' '}
                of <span className="font-medium tabular-nums text-cms-ink">{shownTotal}</span>
              </p>
              <p>Newest first</p>
            </div>
            <ComplaintQueue items={items} />
          </>
        )}

        {!hasError && pagination && (
          <nav
            aria-label="Complaint pages"
            className="flex items-center justify-between gap-3 border-t border-cms-line px-4 py-3 text-sm sm:px-5"
          >
            <span className="text-cms-muted">
              Page <span className="font-medium tabular-nums text-cms-ink">{pagination.page}</span> of{' '}
              <span className="tabular-nums">{pagination.totalPages}</span>
            </span>
            <div className="flex gap-2">
              <PageLink href={pagination.previousHref}>
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </PageLink>
              <PageLink href={pagination.nextHref}>
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </PageLink>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}

function PageLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  const base = 'inline-flex h-9 items-center gap-1 rounded-lg border border-cms-line px-3';
  if (!href) {
    return (
      <span aria-disabled="true" className={cn(base, 'text-cms-muted/60')}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={cn(base, 'font-medium text-cms-ink transition-colors hover:border-cms-indigo/40 hover:text-cms-indigo')}
    >
      {children}
    </Link>
  );
}
