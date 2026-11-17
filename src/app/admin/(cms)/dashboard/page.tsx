import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';
import { formatRelativeTime } from '@/lib/utils';
import { FileText, AlertCircle, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  COMPLAINT_STATUSES,
  getStatusBadge,
  getStatusLabel,
  isLeanStatus,
  STATUS_LABEL,
  type PublicComplaintStatus,
} from '@/lib/complaints/status';
import { createServerClient } from '@/lib/supabase/server';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';

const PAGE_SIZE = 25;
const STATUS_DATABASE_VALUES: Record<PublicComplaintStatus, string[]> = {
  NEW: ['NEW'],
  UNDER_REVIEW: [
    'UNDER_REVIEW',
    'ASSIGNED',
    'IN_PROGRESS',
    'AWAITING_RESPONSE',
    'ESCALATED',
    'REOPENED',
  ],
  RESOLVED: ['RESOLVED'],
  CLOSED: ['CLOSED'],
};

type ComplaintRow = {
  id: string;
  tracking_number: string;
  subject: string;
  status: string;
  created_at: string;
  complaint_categories: { name: string } | { name: string }[] | null;
  complaint_identities:
    | { student_name: string; student_id_number: string }
    | { student_name: string; student_id_number: string }[]
    | null;
};

function relatedOne<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function makeHref(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `/admin/dashboard?${query}` : '/admin/dashboard';
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string; category?: string; page?: string };
}) {
  const staff = await getStudentAffairsContext();
  if (!staff) notFound();
  const supabase = await createServerClient();
  const requestedStatus = searchParams.status ?? '';
  const activeStatus: PublicComplaintStatus | '' = isLeanStatus(requestedStatus)
    ? requestedStatus
    : '';
  const queryText = (searchParams.q ?? '').trim().slice(0, 80);
  const safeSearch = queryText.replace(/[%_,]/g, '');
  const categoryId = (searchParams.category ?? '').trim();
  const parsedPage = Number.parseInt(searchParams.page ?? '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const categoriesPromise = supabase
    .from('complaint_categories')
    .select('id, name')
    .eq('is_active', true)
    .order('name');

  const countStatuses = [...COMPLAINT_STATUSES];
  const statusCountsPromise = Promise.all(
    countStatuses.map(async (status) => {
      const { count, error } = await supabase
        .from('complaints')
        .select('id', { count: 'exact', head: true })
        .in('status', STATUS_DATABASE_VALUES[status]);
      return [status, count ?? 0, Boolean(error)] as const;
    })
  );
  const totalCountPromise = supabase
    .from('complaints')
    .select('id', { count: 'exact', head: true });

  let matchingIds: string[] | null = null;
  let searchError = false;
  if (queryText) {
    if (!safeSearch) {
      matchingIds = [];
    } else {
      const [trackingMatches, identityMatches] = await Promise.all([
        supabase
          .from('complaints')
          .select('id')
          .ilike('tracking_number', `${safeSearch}%`)
          .limit(1000),
        supabase
          .from('complaint_identities')
          .select('complaint_id')
          .eq('student_id_number', safeSearch)
          .limit(1000),
      ]);
      searchError = Boolean(trackingMatches.error || identityMatches.error);
      matchingIds = [
        ...(trackingMatches.data ?? []).map((row) => row.id),
        ...(identityMatches.data ?? []).map((row) => row.complaint_id),
      ];
      matchingIds = [...new Set(matchingIds)];
    }
  }

  let query = supabase
    .from('complaints')
    .select(
      `
      id,
      tracking_number,
      subject,
      status,
      created_at,
      complaint_categories(name),
      complaint_identities(student_name, student_id_number)
    `,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (activeStatus) query = query.in('status', STATUS_DATABASE_VALUES[activeStatus]);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (matchingIds) {
    query = matchingIds.length
      ? query.in('id', matchingIds)
      : query.eq('id', '00000000-0000-0000-0000-000000000000');
  }

  const [queue, categoriesResult, statusCountEntries, totalCount] = await Promise.all([
    query,
    categoriesPromise,
    statusCountsPromise,
    totalCountPromise,
  ]);
  const complaints = (queue.data ?? []) as ComplaintRow[];
  const totalFiltered = queue.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const statusCounts = Object.fromEntries(
    statusCountEntries.map(([status, count]) => [status, count])
  ) as Record<PublicComplaintStatus, number>;
  const filters: Array<'' | PublicComplaintStatus> = ['', ...COMPLAINT_STATUSES];
  const hasError = Boolean(
    queue.error ||
    categoriesResult.error ||
    searchError ||
    totalCount.error ||
    statusCountEntries.some(([, , error]) => error)
  );
  const keepFilters = { q: queryText || undefined, category: categoryId || undefined };

  const resultCount =
    activeStatus || categoryId || queryText ? totalFiltered : (totalCount.count ?? 0);
  const hasActiveFilters = Boolean(activeStatus || categoryId || queryText);

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary/75">
            Student Affairs · Case desk
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-[2rem]">
            Complaints
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {resultCount} {resultCount === 1 ? 'case' : 'cases'}
            {hasActiveFilters ? ' match your search' : ' in the queue'}
          </p>
        </div>
      </header>

      <section aria-label="Complaint totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {COMPLAINT_STATUSES.map((status) => {
          const isActive = activeStatus === status;
          return (
            <Link
              key={status}
              href={makeHref({ ...keepFilters, status })}
              aria-current={isActive ? 'page' : undefined}
              className={`group rounded-lg border bg-card px-4 py-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive ? 'border-primary ring-1 ring-primary/15' : 'border-border'}`}
            >
              <span className="block text-xs font-medium text-muted-foreground">
                {STATUS_LABEL[status]}
              </span>
              <span className="mt-2 block text-2xl font-semibold tabular-nums text-foreground">
                {statusCounts[status]}
              </span>
            </Link>
          );
        })}
      </section>

      <section
        aria-labelledby="find-case-heading"
        className="rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="mb-3">
          <h2 id="find-case-heading" className="text-sm font-semibold text-foreground">
            Find a case
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Search by tracking reference or exact student ID, then narrow by category or status.
          </p>
        </div>
        <form
          action="/admin/dashboard"
          method="GET"
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(200px,260px)_auto]"
        >
          {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
          <Input
            name="q"
            defaultValue={queryText}
            placeholder="Tracking reference or exact student ID"
            aria-label="Search tracking reference or student ID"
            maxLength={80}
            className="h-11"
          />
          <label className="sr-only" htmlFor="complaint-category">
            Filter by category
          </label>
          <select
            id="complaint-category"
            name="category"
            defaultValue={categoryId}
            className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All active categories</option>
            {(categoriesResult.data ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <Button type="submit" className="h-11 px-5">
            <Search data-icon="inline-start" />
            Search
          </Button>
        </form>
      </section>

      <nav aria-label="Filter complaints by status" className="flex flex-wrap gap-2">
        {filters.map((status) => {
          const label = status === '' ? 'All statuses' : STATUS_LABEL[status];
          const count = status === '' ? (totalCount.count ?? 0) : statusCounts[status];
          const isActive = activeStatus === status;
          return (
            <Link
              key={status || 'all'}
              href={makeHref({ ...keepFilters, status: status || undefined })}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${isActive ? 'bg-white/15 text-white' : 'bg-muted text-muted-foreground'}`}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </nav>

      {hasError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/5 p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <p className="font-medium">The queue could not be loaded.</p>
            <p className="mt-1 text-muted-foreground">Refresh the page or try again shortly.</p>
          </div>
        </div>
      )}

      {!hasError && complaints.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center px-5 py-12 text-center">
            <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-foreground">
              {hasActiveFilters ? 'No matching cases' : 'Your queue is clear'}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {hasActiveFilters
                ? 'Try another search or remove a filter to see more cases.'
                : 'New student complaints will appear here when they are submitted.'}
            </p>
            {hasActiveFilters && (
              <Link
                href="/admin/dashboard"
                className="mt-4 min-h-11 rounded-md px-3 py-3 text-sm font-medium text-primary underline underline-offset-4"
              >
                Clear search and filters
              </Link>
            )}
          </CardContent>
        </Card>
      )}

      {!hasError && complaints.length > 0 && (
        <section
          aria-label="Complaint results"
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold text-foreground">Latest cases</h2>
            <span className="text-xs text-muted-foreground">Newest first</span>
          </div>
          <ul className="divide-y divide-border">
            {complaints.map((complaint) => {
              const identity = relatedOne(complaint.complaint_identities);
              const category = relatedOne(complaint.complaint_categories);
              return (
                <li key={complaint.id}>
                  <Link
                    href={`/admin/complaints/${complaint.id}`}
                    className="flex min-h-[88px] items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {identity?.student_name ?? 'Student'}
                        </span>
                        <span className="truncate font-mono text-xs text-primary">
                          {complaint.tracking_number}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-sm text-muted-foreground">
                        {complaint.subject}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        {identity?.student_id_number ?? 'ID unavailable'}{' '}
                        <span aria-hidden="true">·</span> {category?.name ?? 'Uncategorized'}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-2">
                      <Badge
                        variant={
                          getStatusBadge(complaint.status) as Parameters<typeof Badge>[0]['variant']
                        }
                      >
                        {getStatusLabel(complaint.status)}
                      </Badge>
                      <time
                        dateTime={complaint.created_at}
                        className="text-xs text-muted-foreground"
                      >
                        {formatRelativeTime(complaint.created_at)}
                      </time>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!hasError && totalFiltered > 0 && (
        <nav
          aria-label="Complaint pages"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm"
        >
          <span className="text-muted-foreground">
            Page {page} of {totalPages} <span aria-hidden="true">·</span> {totalFiltered} results
          </span>
          <div className="flex gap-2">
            <Link
              aria-disabled={page <= 1}
              tabIndex={page <= 1 ? -1 : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border border-border px-3 transition-colors ${page <= 1 ? 'pointer-events-none opacity-40' : 'hover:border-primary/40 hover:text-primary'}`}
              href={makeHref({
                ...keepFilters,
                status: activeStatus || undefined,
                page: page > 2 ? String(page - 1) : undefined,
              })}
            >
              <ChevronLeft data-icon="inline-start" />
              Previous
            </Link>
            <Link
              aria-disabled={page >= totalPages}
              tabIndex={page >= totalPages ? -1 : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border border-border px-3 transition-colors ${page >= totalPages ? 'pointer-events-none opacity-40' : 'hover:border-primary/40 hover:text-primary'}`}
              href={makeHref({
                ...keepFilters,
                status: activeStatus || undefined,
                page: String(page + 1),
              })}
            >
              Next
              <ChevronRight data-icon="inline-end" />
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
