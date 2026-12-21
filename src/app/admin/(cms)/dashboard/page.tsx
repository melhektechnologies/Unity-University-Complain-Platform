import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertCircle, ArrowDownUp, ChevronLeft, ChevronRight, FileText, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRelativeTime } from '@/lib/utils';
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
  UNDER_REVIEW: ['UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_RESPONSE', 'ESCALATED', 'REOPENED'],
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
  complaint_identities: { student_name: string; student_id_number: string } | { student_name: string; student_id_number: string }[] | null;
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
  const activeStatus: PublicComplaintStatus | '' = isLeanStatus(requestedStatus) ? requestedStatus : '';
  const queryText = (searchParams.q ?? '').trim().slice(0, 80);
  const safeSearch = queryText.replace(/[%_,]/g, '');
  const categoryId = (searchParams.category ?? '').trim();
  const parsedPage = Number.parseInt(searchParams.page ?? '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const categoriesPromise = supabase.from('complaint_categories').select('id, name').eq('is_active', true).order('name');
  const statusCountEntriesPromise = Promise.all(
    COMPLAINT_STATUSES.map(async (status) => {
      const { count, error } = await supabase.from('complaints').select('id', { count: 'exact', head: true }).in('status', STATUS_DATABASE_VALUES[status]);
      return [status, count ?? 0, Boolean(error)] as const;
    })
  );
  const totalCountPromise = supabase.from('complaints').select('id', { count: 'exact', head: true });

  let matchingIds: string[] | null = null;
  let searchError = false;
  if (queryText) {
    if (!safeSearch) matchingIds = [];
    else {
      const [trackingMatches, identityMatches] = await Promise.all([
        supabase.from('complaints').select('id').ilike('tracking_number', `${safeSearch}%`).limit(1000),
        supabase.from('complaint_identities').select('complaint_id').eq('student_id_number', safeSearch).limit(1000),
      ]);
      searchError = Boolean(trackingMatches.error || identityMatches.error);
      matchingIds = [...new Set([...(trackingMatches.data ?? []).map((row) => row.id), ...(identityMatches.data ?? []).map((row) => row.complaint_id)])];
    }
  }

  let query = supabase.from('complaints').select(`id, tracking_number, subject, status, created_at, complaint_categories(name), complaint_identities(student_name, student_id_number)`, { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (activeStatus) query = query.in('status', STATUS_DATABASE_VALUES[activeStatus]);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (matchingIds) query = matchingIds.length ? query.in('id', matchingIds) : query.eq('id', '00000000-0000-0000-0000-000000000000');

  const [queue, categoriesResult, statusCountEntries, totalCount] = await Promise.all([query, categoriesPromise, statusCountEntriesPromise, totalCountPromise]);
  const complaints = (queue.data ?? []) as ComplaintRow[];
  const totalFiltered = queue.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const statusCounts = Object.fromEntries(statusCountEntries.map(([status, count]) => [status, count])) as Record<PublicComplaintStatus, number>;
  const filters: Array<'' | PublicComplaintStatus> = ['', ...COMPLAINT_STATUSES];
  const hasError = Boolean(queue.error || categoriesResult.error || searchError || totalCount.error || statusCountEntries.some(([, , error]) => error));
  const keepFilters = { q: queryText || undefined, category: categoryId || undefined };
  const visibleTotal = activeStatus || categoryId || queryText ? totalFiltered : totalCount.count ?? 0;

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary/70">Office of Student Affairs</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Complaint inbox</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Review incoming concerns and move each case toward resolution.</p>
        </div>
        <div className="flex items-center justify-between gap-5 rounded-md border border-border bg-card px-4 py-3 sm:min-w-40">
          <p className="text-sm font-medium text-muted-foreground">{activeStatus ? STATUS_LABEL[activeStatus] : 'All cases'}</p>
          <p className="text-2xl font-semibold tabular-nums text-foreground">{visibleTotal}</p>
        </div>
      </section>

      <section aria-label="Complaint status filters" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {filters.map((status) => {
          const label = status === '' ? 'All complaints' : STATUS_LABEL[status];
          const count = status === '' ? (totalCount.count ?? 0) : statusCounts[status];
          const isActive = activeStatus === status;
          const tone = status === 'NEW' ? 'text-sky-700' : status === 'UNDER_REVIEW' ? 'text-primary' : status === 'RESOLVED' ? 'text-emerald-700' : status === 'CLOSED' ? 'text-slate-600' : 'text-muted-foreground';
          return (
            <Link key={status || 'all'} href={makeHref({ ...keepFilters, status: status || undefined })} aria-current={isActive ? 'page' : undefined} className={`group flex min-h-[4.5rem] items-center justify-between gap-3 rounded-md border px-4 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${isActive ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/40'}`}>
              <span className={`text-sm font-medium ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>{label}</span>
              <span className={`text-2xl font-semibold tabular-nums ${isActive ? 'text-primary-foreground' : tone}`}>{count}</span>
            </Link>
          );
        })}
      </section>

      <section aria-label="Search and filter complaints" className="rounded-md border border-border bg-card p-4 sm:p-5">
        <form action="/admin/dashboard" method="GET" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.55fr)_auto] sm:items-end">
          {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="complaint-search" className="text-xs font-medium text-muted-foreground">Tracking reference or student ID</label>
            <Input id="complaint-search" name="q" defaultValue={queryText} placeholder="Enter a tracking reference or exact ID" maxLength={80} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="complaint-category" className="text-xs font-medium text-muted-foreground">Category</label>
            <select id="complaint-category" name="category" defaultValue={categoryId} className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">All active categories</option>
              {(categoriesResult.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            {(activeStatus || categoryId || queryText) && <Link href="/admin/dashboard" className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Clear filters</Link>}
            <Button type="submit" className="min-h-10 sm:min-w-28"><Search data-icon="inline-start" />Search</Button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-md border border-border bg-card" aria-label="Complaint list">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
          <div><h2 className="text-sm font-semibold text-foreground">Case queue</h2><p className="mt-0.5 text-xs text-muted-foreground">Newest submissions first</p></div>
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"><ArrowDownUp className="size-3.5" /> Updated by submission date</div>
        </div>
        {hasError && <div role="alert" className="m-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />The queue could not be loaded. Refresh the page or try again shortly.</div>}
        {!hasError && complaints.length === 0 && <div className="flex flex-col items-center px-5 py-14 text-center sm:py-16"><span className="flex size-12 items-center justify-center rounded-full bg-muted text-primary"><FileText className="size-5" aria-hidden="true" /></span><h3 className="mt-4 text-base font-semibold text-foreground">{activeStatus || categoryId || queryText ? 'No matching cases' : 'Your inbox is clear'}</h3><p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{activeStatus || categoryId || queryText ? 'No cases match these filters. Adjust your search or clear filters to see the full inbox.' : 'New student concerns will appear here when they are submitted.'}</p>{(activeStatus || categoryId || queryText) && <Link href="/admin/dashboard" className="mt-4 inline-flex min-h-10 items-center rounded-md px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline">Clear filters</Link>}</div>}
        {!hasError && complaints.length > 0 && <>
          <div className="hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"><tr><th scope="col" className="px-5 py-3.5">Student / reference</th><th scope="col" className="px-4 py-3.5">Category</th><th scope="col" className="px-4 py-3.5">Concern</th><th scope="col" className="px-4 py-3.5">Status</th><th scope="col" className="px-4 py-3.5">Received</th><th scope="col" className="px-4 py-3.5"><span className="sr-only">Open case</span></th></tr></thead>
              <tbody className="divide-y divide-border">
                {complaints.map((complaint) => {
                  const identity = relatedOne(complaint.complaint_identities);
                  const category = relatedOne(complaint.complaint_categories);
                  return <tr key={complaint.id} className="group transition-colors hover:bg-muted/40"><td className="px-5 py-4"><Link href={`/admin/complaints/${complaint.id}`} className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="block font-semibold text-foreground group-hover:text-primary">{identity?.student_name ?? 'Student'}</span><span className="mt-1 block font-mono text-xs text-muted-foreground">{complaint.tracking_number}</span></Link></td><td className="px-4 py-4 text-sm text-muted-foreground">{category?.name ?? 'Uncategorized'}</td><td className="max-w-64 px-4 py-4"><span className="block truncate font-medium text-foreground" title={complaint.subject}>{complaint.subject}</span><span className="mt-1 block font-mono text-xs text-muted-foreground">ID {identity?.student_id_number ?? 'unavailable'}</span></td><td className="px-4 py-4"><Badge className="whitespace-nowrap px-2.5 py-1" variant={getStatusBadge(complaint.status) as Parameters<typeof Badge>[0]['variant']}>{getStatusLabel(complaint.status)}</Badge></td><td className="whitespace-nowrap px-4 py-4 text-xs tabular-nums text-muted-foreground">{formatRelativeTime(complaint.created_at)}</td><td className="px-4 py-4 text-right"><Link href={`/admin/complaints/${complaint.id}`} aria-label={`Open case ${complaint.tracking_number}`} className="inline-flex min-h-9 items-center rounded-md px-2 text-xs font-semibold text-primary opacity-80 transition-colors hover:bg-primary/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Open<span aria-hidden="true" className="ml-1">→</span></Link></td></tr>;
                })}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-border md:hidden">
            {complaints.map((complaint) => {
              const identity = relatedOne(complaint.complaint_identities);
              const category = relatedOne(complaint.complaint_categories);
              return <Link key={complaint.id} href={`/admin/complaints/${complaint.id}`} className="block px-4 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-foreground">{identity?.student_name ?? 'Student'}</p><p className="mt-1 truncate text-xs text-muted-foreground">{category?.name ?? 'Uncategorized'} · <span className="font-mono">{complaint.tracking_number}</span></p></div><Badge variant={getStatusBadge(complaint.status) as Parameters<typeof Badge>[0]['variant']}>{getStatusLabel(complaint.status)}</Badge></div><p className="mt-3 truncate text-sm text-muted-foreground">{complaint.subject}</p><p className="mt-2 text-xs text-muted-foreground">{formatRelativeTime(complaint.created_at)}</p></Link>;
            })}
          </div>
        </>}
        {!hasError && totalFiltered > 0 && <nav aria-label="Complaint pages" className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm sm:px-5"><span className="text-xs text-muted-foreground">Page {page} of {totalPages} <span className="hidden sm:inline">· {totalFiltered} results</span></span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-medium ${page <= 1 ? 'pointer-events-none opacity-40' : 'hover:bg-muted'}`} href={makeHref({ ...keepFilters, status: activeStatus || undefined, page: page > 2 ? String(page - 1) : undefined })}><ChevronLeft className="size-3.5" />Previous</Link><Link aria-disabled={page >= totalPages} className={`inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-medium ${page >= totalPages ? 'pointer-events-none opacity-40' : 'hover:bg-muted'}`} href={makeHref({ ...keepFilters, status: activeStatus || undefined, page: String(page + 1) })}>Next<ChevronRight className="size-3.5" /></Link></div></nav>}
      </section>
    </div>
  );
}
