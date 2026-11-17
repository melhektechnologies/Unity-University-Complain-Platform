import { createServerClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { ComplaintStatusPanel } from '@/components/admin/complaint-status-panel';
import { getStatusBadge, getStatusLabel } from '@/lib/complaints/status';

export default async function ComplaintDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient();
  const staff = await getStudentAffairsContext();
  if (!staff) notFound();

  const { data: complaint, error } = await supabase
    .from('complaints')
    .select(
      `
      id,
      tracking_number,
      subject,
      description,
      status,
      created_at,
      updated_at,
      complaint_categories(name),
      complaint_identities(
        student_name,
        student_id_number,
        phone,
        email
      ),
      complaint_updates(
        id,
        message,
        is_public,
        created_at
      ),
      complaint_status_history(
        id,
        from_status,
        to_status,
        created_at
      ),
      complaint_attachments(
        file_name,
        file_size_bytes,
        mime_type,
        storage_path,
        is_internal_only
      )
    `
    )
    .eq('id', params.id)
    .eq('complaint_updates.is_public', true)
    .eq('complaint_attachments.is_internal_only', false)
    .single();

  if (error || !complaint) notFound();

  const identity = Array.isArray(complaint.complaint_identities)
    ? complaint.complaint_identities[0]
    : complaint.complaint_identities;

  const category = Array.isArray(complaint.complaint_categories)
    ? complaint.complaint_categories[0]
    : complaint.complaint_categories;
  const admin = createAdminClient();
  const attachments = await Promise.all(
    (complaint.complaint_attachments ?? []).map(
      async (attachment: {
        file_name: string;
        file_size_bytes: number;
        mime_type: string;
        storage_path: string;
      }) => {
        const { data } = await admin.storage
          .from('complaint-attachments')
          .createSignedUrl(attachment.storage_path, 60);
        return { ...attachment, signedUrl: data?.signedUrl ?? null };
      }
    )
  );

  const publicUpdates = (complaint.complaint_updates ?? []).filter(
    (u: { is_public: boolean }) => u.is_public
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href="/admin/dashboard"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-4" aria-hidden="true" /> Back to complaints
      </Link>

      <header className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary/75">
              Case file
            </p>
            <h1 className="mt-2 break-words text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
              {(identity as { student_name?: string } | null)?.student_name ?? 'Complaint'}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="font-mono font-medium text-primary">
                {complaint.tracking_number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{(category as { name?: string } | null)?.name ?? 'Uncategorized'}</span>
              <span aria-hidden="true">·</span>
              <span>Submitted {formatRelativeTime(complaint.created_at)}</span>
            </div>
          </div>
          <Badge
            variant={getStatusBadge(complaint.status) as Parameters<typeof Badge>[0]['variant']}
            className="px-3 py-1 text-sm"
          >
            {getStatusLabel(complaint.status)}
          </Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Issue details</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                {complaint.description || 'No written description was provided.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Evidence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {attachments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No evidence attached.</p>
              ) : (
                attachments.map((attachment, index) => (
                  <div
                    key={`${attachment.storage_path}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-3 text-sm"
                  >
                    <span className="min-w-0 truncate text-foreground">
                      {attachment.file_name}{' '}
                      <span className="text-muted-foreground">
                        · {(attachment.file_size_bytes / (1024 * 1024)).toFixed(1)} MB
                      </span>
                    </span>
                    {attachment.signedUrl ? (
                      <a
                        href={attachment.signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-11 shrink-0 px-2 py-3 font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Open evidence
                      </a>
                    ) : (
                      <span className="shrink-0 text-muted-foreground">Unavailable</span>
                    )}
                  </div>
                ))
              )}
              <p className="text-[10px] text-muted-foreground">
                Evidence links expire after one minute.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Student-visible updates</CardTitle>
              <p className="text-sm text-muted-foreground">
                Messages shown on the student tracking page.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {publicUpdates.length === 0 ? (
                <p className="text-sm text-muted-foreground">No updates have been sent yet.</p>
              ) : (
                publicUpdates.map((u: { id: string; message: string; created_at: string }) => (
                  <div key={u.id} className="border-l-2 border-primary/35 py-1 pl-4">
                    <p className="mb-1 text-xs text-muted-foreground">
                      {formatDate(u.created_at, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="text-sm text-foreground">{u.message}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <aside aria-label="Case actions and student contact" className="space-y-5">
          <ComplaintStatusPanel complaintId={complaint.id} currentStatus={complaint.status} />

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Student contact</CardTitle>
              <p className="text-sm text-muted-foreground">Details provided with this complaint.</p>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Name</p>
                <p className="mt-1 text-foreground">
                  {(identity as { student_name?: string } | null)?.student_name ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Student ID</p>
                <p className="font-mono text-foreground">
                  {(identity as { student_id_number?: string } | null)?.student_id_number ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                {(identity as { phone?: string | null } | null)?.phone ? (
                  <a
                    href={`tel:${(identity as { phone: string }).phone}`}
                    className="text-primary hover:underline"
                  >
                    {(identity as { phone: string }).phone}
                  </a>
                ) : (
                  <p className="text-foreground">—</p>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                {(identity as { email?: string | null } | null)?.email ? (
                  <a
                    href={`mailto:${(identity as { email: string }).email}`}
                    className="break-all text-primary hover:underline"
                  >
                    {(identity as { email: string }).email}
                  </a>
                ) : (
                  <p className="text-foreground">—</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Status history</CardTitle>
              <p className="text-sm text-muted-foreground">
                Recorded status changes for this case.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {(complaint.complaint_status_history ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No status changes recorded yet.</p>
              ) : (
                (
                  complaint.complaint_status_history as Array<{
                    id: string;
                    from_status: string | null;
                    to_status: string;
                    created_at: string;
                  }>
                )
                  .sort(
                    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                  )
                  .map((history) => (
                    <div key={history.id} className="border-l-2 border-border py-0.5 pl-3 text-sm">
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(history.created_at)}
                      </p>
                      <p className="text-foreground">
                        {history.from_status
                          ? `${getStatusLabel(history.from_status)} → ${getStatusLabel(history.to_status)}`
                          : `Set to ${getStatusLabel(history.to_status)}`}
                      </p>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
