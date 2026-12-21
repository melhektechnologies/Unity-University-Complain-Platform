import { createServerClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';
import { notFound } from 'next/navigation';
import { CaseWorkspace } from '@/components/admin/case-workspace';
import type { HistoryEntry } from '@/components/admin/status-history';

type Identity = {
  student_name?: string;
  student_id_number?: string;
  phone?: string | null;
  email?: string | null;
};

export default async function ComplaintDetailPage({
  params,
}: {
  params: { id: string };
}) {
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

  const identity = (
    Array.isArray(complaint.complaint_identities)
      ? complaint.complaint_identities[0]
      : complaint.complaint_identities
  ) as Identity | null;

  const category = (
    Array.isArray(complaint.complaint_categories)
      ? complaint.complaint_categories[0]
      : complaint.complaint_categories
  ) as { name?: string } | null;
  const admin = createAdminClient();
  const attachments = await Promise.all(
    (complaint.complaint_attachments ?? []).map(async (attachment: {
      file_name: string;
      file_size_bytes: number;
      mime_type: string;
      storage_path: string;
    }) => {
      const { data } = await admin.storage
        .from('complaint-attachments')
        .createSignedUrl(attachment.storage_path, 60);
      return { ...attachment, signedUrl: data?.signedUrl ?? null };
    })
  );

  const publicUpdates = (
    (complaint.complaint_updates ?? []) as Array<{
      id: string;
      message: string;
      is_public: boolean;
      created_at: string;
    }>
  )
    .filter((u) => u.is_public)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const history = (complaint.complaint_status_history ?? []) as HistoryEntry[];

  return (
    <CaseWorkspace
      complaint={{
        id: complaint.id,
        trackingNumber: complaint.tracking_number,
        subject: complaint.subject,
        description: complaint.description,
        status: complaint.status,
        createdAt: complaint.created_at,
        categoryName: category?.name ?? null,
      }}
      identity={
        identity
          ? {
              studentName: identity.student_name ?? null,
              studentIdNumber: identity.student_id_number ?? null,
              phone: identity.phone ?? null,
              email: identity.email ?? null,
            }
          : null
      }
      attachments={attachments.map((attachment, index) => ({
        key: `${attachment.storage_path}-${index}`,
        fileName: attachment.file_name,
        sizeBytes: attachment.file_size_bytes,
        mimeType: attachment.mime_type,
        signedUrl: attachment.signedUrl,
      }))}
      updates={publicUpdates.map((update) => ({
        id: update.id,
        message: update.message,
        createdAt: update.created_at,
      }))}
      history={history}
    />
  );
}
