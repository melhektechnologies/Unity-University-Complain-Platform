import { createServerClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, ExternalLink, FileText, MessageSquareText, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { ComplaintStatusPanel } from '@/components/admin/complaint-status-panel';
import { getStatusBadge, getStatusLabel } from '@/lib/complaints/status';

export default async function ComplaintDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient();
  const staff = await getStudentAffairsContext();
  if (!staff) notFound();

  const { data: complaint, error } = await supabase.from('complaints').select(`
    id, tracking_number, subject, description, status, created_at, updated_at,
    complaint_categories(name),
    complaint_identities(student_name, student_id_number, phone, email),
    complaint_updates(id, message, is_public, created_at),
    complaint_status_history(id, from_status, to_status, created_at),
    complaint_attachments(file_name, file_size_bytes, mime_type, storage_path, is_internal_only)
  `).eq('id', params.id).eq('complaint_updates.is_public', true).eq('complaint_attachments.is_internal_only', false).single();

  if (error || !complaint) notFound();
  const identity = Array.isArray(complaint.complaint_identities) ? complaint.complaint_identities[0] : complaint.complaint_identities;
  const category = Array.isArray(complaint.complaint_categories) ? complaint.complaint_categories[0] : complaint.complaint_categories;
  const admin = createAdminClient();
  const attachments = await Promise.all((complaint.complaint_attachments ?? []).map(async (attachment: { file_name: string; file_size_bytes: number; mime_type: string; storage_path: string }) => {
    const { data } = await admin.storage.from('complaint-attachments').createSignedUrl(attachment.storage_path, 60);
    return { ...attachment, signedUrl: data?.signedUrl ?? null };
  }));
  const publicUpdates = (complaint.complaint_updates ?? []).filter((update: { is_public: boolean }) => update.is_public);
  const statusHistory = (complaint.complaint_status_history ?? []) as Array<{ id: string; from_status: string | null; to_status: string; created_at: string }>;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/dashboard" className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-primary"><ChevronLeft className="size-4" />Back to complaint queue</Link>

      <section className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary/70">Case file</p>
          <h1 className="mt-2 max-w-4xl break-words text-2xl font-semibold leading-tight tracking-tight text-primary sm:text-3xl">{complaint.subject}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="font-mono font-medium text-foreground">{complaint.tracking_number}</span><span aria-hidden="true">·</span>
            <span>{category?.name ?? 'Uncategorized'}</span><span aria-hidden="true">·</span><span>Received {formatRelativeTime(complaint.created_at)}</span>
          </div>
        </div>
        <Badge className="w-fit shrink-0 px-3 py-1" variant={getStatusBadge(complaint.status) as Parameters<typeof Badge>[0]['variant']}>{getStatusLabel(complaint.status)}</Badge>
      </section>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader className="border-b border-border pb-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-md bg-muted text-primary"><FileText className="size-4" /></span><div><CardTitle className="text-base">Concern details</CardTitle><p className="mt-1 text-xs text-muted-foreground">Submitted by {identity?.student_name ?? 'Student'}</p></div></div></CardHeader>
            <CardContent className="pt-5"><p className="max-w-[72ch] whitespace-pre-wrap break-words text-[15px] leading-7 text-foreground [overflow-wrap:anywhere]">{complaint.description}</p></CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-md bg-muted text-primary"><FileText className="size-4" /></span><div><CardTitle className="text-base">Supporting evidence</CardTitle><p className="mt-1 text-xs text-muted-foreground">Files provided with this complaint</p></div></div></CardHeader>
            <CardContent className="pt-4">
              {attachments.length === 0 ? <p className="py-2 text-sm text-muted-foreground">No evidence was attached.</p> : <ul className="divide-y divide-border">{attachments.map((attachment, index) => <li key={`${attachment.storage_path}-${index}`} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{attachment.file_name}</p><p className="mt-1 text-xs text-muted-foreground">{(attachment.file_size_bytes / (1024 * 1024)).toFixed(1)} MB · {attachment.mime_type}</p></div>{attachment.signedUrl ? <a href={attachment.signedUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline"><span className="sr-only">Open </span>Open file<ExternalLink className="size-3.5" /></a> : <span className="shrink-0 text-xs text-muted-foreground">Unavailable</span>}</li>)}</ul>}
              {attachments.length > 0 && <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">Secure file links expire after one minute.</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border pb-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-md bg-muted text-primary"><MessageSquareText className="size-4" /></span><div><CardTitle className="text-base">Updates to student</CardTitle><p className="mt-1 text-xs text-muted-foreground">Messages visible from the student tracking page</p></div></div></CardHeader>
            <CardContent className="pt-4">
              {publicUpdates.length === 0 ? <p className="py-2 text-sm text-muted-foreground">No student updates have been sent.</p> : <ol className="flex flex-col gap-4">{publicUpdates.map((update: { id: string; message: string; created_at: string }) => <li key={update.id} className="border-l-2 border-primary/30 pl-4"><p className="text-xs font-medium text-muted-foreground">{formatDate(update.created_at, { day: 'numeric', month: 'short', year: 'numeric' })}</p><p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-foreground">{update.message}</p></li>)}</ol>}
            </CardContent>
          </Card>
        </div>

        <aside className="flex flex-col gap-5">
          <ComplaintStatusPanel complaintId={complaint.id} currentStatus={complaint.status} />
          <Card>
            <CardHeader className="border-b border-border pb-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-md bg-muted text-primary"><UserRound className="size-4" /></span><div><CardTitle className="text-base">Student information</CardTitle><p className="mt-1 text-xs text-muted-foreground">Confidential case information</p></div></div></CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4 text-sm">
              <div><p className="text-xs text-muted-foreground">Full name</p><p className="mt-1 font-medium text-foreground">{identity?.student_name ?? '—'}</p></div>
              <div><p className="text-xs text-muted-foreground">Student ID</p><p className="mt-1 font-mono text-foreground">{identity?.student_id_number ?? '—'}</p></div>
              <div><p className="text-xs text-muted-foreground">Phone</p>{identity?.phone ? <a href={`tel:${identity.phone}`} className="mt-1 inline-block text-primary hover:underline">{identity.phone}</a> : <p className="mt-1 text-foreground">—</p>}</div>
              <div><p className="text-xs text-muted-foreground">Email</p>{identity?.email ? <a href={`mailto:${identity.email}`} className="mt-1 block break-all text-primary hover:underline">{identity.email}</a> : <p className="mt-1 text-foreground">—</p>}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="border-b border-border pb-4"><CardTitle className="text-base">Status history</CardTitle></CardHeader>
            <CardContent className="pt-4">{statusHistory.length === 0 ? <p className="text-sm text-muted-foreground">No status changes recorded.</p> : <ol className="flex flex-col gap-4">{[...statusHistory].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((history) => <li key={history.id} className="border-l border-border pl-3"><p className="text-xs text-muted-foreground">{formatRelativeTime(history.created_at)}</p><p className="mt-1 text-sm font-medium text-foreground">{history.from_status ? `${getStatusLabel(history.from_status)} → ${getStatusLabel(history.to_status)}` : `Set to ${getStatusLabel(history.to_status)}`}</p></li>)}</ol>}</CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
