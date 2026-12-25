import { notFound, redirect } from 'next/navigation';
import {
  COMPLAINT_STATUSES,
  isLeanStatus,
  STATUS_LABEL,
  type PublicComplaintStatus,
} from '@/lib/complaints/status';
import { createServerClient } from '@/lib/supabase/server';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';
import type { ActiveFilter } from '@/components/admin/queue-filters';
import type { QueueItem } from '@/components/admin/complaint-queue';
import { InboxView } from '@/components/admin/inbox-view';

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
  const activeStatus: PublicComplaintStatus | '' = isLeanStatus(requestedStatus) ? requestedStatus : '';
  const queryText = (searchParams.q ?? '').trim().slice(0, 80);
  const safeSearch = queryText.replace(/[%_,]/g, '');
  const categoryId = (searchParams.category ?? '').trim();
  const parsedPage = Number.parseInt(searchParams.page ?? '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.min(parsedPage, 10000) : 1;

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
  const hasError = Boolean(
    queue.error || categoriesResult.error || searchError || totalCount.error || statusCountEntries.some(([, , error]) => error)
  );
  const keepFilters = { q: queryText || undefined, category: categoryId || undefined };
  const statusParam = activeStatus || undefined;

  // Any page number past the available results returns to the closest valid page
  // instead of rendering an empty page or an "inbox is clear" state.
  if (!hasError && (page > totalPages || (totalFiltered === 0 && page > 1))) {
    const validPage = Math.min(page, totalPages);
    redirect(
      makeHref({
        ...keepFilters,
        status: statusParam,
        page: validPage > 1 ? String(validPage) : undefined,
      })
    );
  }

  const categories = (categoriesResult.data ?? []) as Array<{ id: string; name: string }>;
  const allTotal = totalCount.count ?? 0;
  const isFiltered = Boolean(activeStatus || categoryId || queryText);
  const shownTotal = isFiltered ? totalFiltered : allTotal;
  const categoryName = categories.find((category) => category.id === categoryId)?.name;

  const activeFilters: ActiveFilter[] = [];
  if (activeStatus) {
    activeFilters.push({
      key: 'status',
      label: `Status: ${STATUS_LABEL[activeStatus]}`,
      removeHref: makeHref({ ...keepFilters }),
    });
  }
  if (categoryId) {
    activeFilters.push({
      key: 'category',
      label: `Category: ${categoryName ?? 'Selected'}`,
      removeHref: makeHref({ q: keepFilters.q, status: activeStatus || undefined }),
    });
  }
  if (queryText) {
    activeFilters.push({
      key: 'q',
      label: `Search: “${queryText}”`,
      removeHref: makeHref({ category: keepFilters.category, status: activeStatus || undefined }),
    });
  }

  const items: QueueItem[] = complaints.map((complaint) => {
    const identity = relatedOne(complaint.complaint_identities);
    const category = relatedOne(complaint.complaint_categories);
    return {
      id: complaint.id,
      trackingNumber: complaint.tracking_number,
      subject: complaint.subject,
      status: complaint.status,
      createdAt: complaint.created_at,
      categoryName: category?.name ?? null,
      studentName: identity?.student_name ?? null,
      studentIdNumber: identity?.student_id_number ?? null,
    };
  });

  const rangeStart = totalFiltered === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, totalFiltered);
  const retryHref = makeHref({
    ...keepFilters,
    status: statusParam,
    page: page > 1 ? String(page) : undefined,
  });

  return (
    <InboxView
      staffName={staff.fullName ?? ''}
      statusCounts={statusCounts}
      allTotal={allTotal}
      activeStatus={activeStatus}
      hrefFor={(status) => makeHref({ ...keepFilters, status: status || undefined })}
      queryText={queryText}
      categoryId={categoryId}
      categories={categories}
      activeFilters={activeFilters}
      items={items}
      hasError={hasError}
      isFiltered={isFiltered}
      shownTotal={shownTotal}
      rangeStart={rangeStart}
      rangeEnd={rangeEnd}
      retryHref={retryHref}
      pagination={
        totalFiltered > PAGE_SIZE
          ? {
              page,
              totalPages,
              previousHref:
                page > 1
                  ? makeHref({ ...keepFilters, status: statusParam, page: page > 2 ? String(page - 1) : undefined })
                  : null,
              nextHref: page < totalPages ? makeHref({ ...keepFilters, status: statusParam, page: String(page + 1) }) : null,
            }
          : null
      }
    />
  );
}
