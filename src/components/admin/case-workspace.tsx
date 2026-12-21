import Link from 'next/link';
import { ChevronLeft, Download, Eye, FileText, Mail, MessageSquare, Paperclip, Phone } from 'lucide-react';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { ComplaintStatusPanel } from './complaint-status-panel';
import { StudentMessagePanel } from './student-message-panel';
import { StatusBadge } from './status-badge';
import { CaseSection } from './case-section';
import { EmptyState } from './empty-state';
import { StatusHistory, type HistoryEntry } from './status-history';

export type CaseIdentity = {
  studentName: string | null;
  studentIdNumber: string | null;
  phone: string | null;
  email: string | null;
};

export type CaseAttachment = {
  key: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  signedUrl: string | null;
};

export type CaseUpdate = { id: string; message: string; createdAt: string };

export type CaseWorkspaceProps = {
  complaint: {
    id: string;
    trackingNumber: string;
    subject: string;
    description: string;
    status: string;
    createdAt: string;
    categoryName: string | null;
  };
  identity: CaseIdentity | null;
  attachments: CaseAttachment[];
  updates: CaseUpdate[];
  history: HistoryEntry[];
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileKind(mimeType: string, fileName: string): string {
  const extension = fileName.includes('.') ? fileName.split('.').pop()?.toUpperCase() : undefined;
  if (extension && extension.length <= 4) return extension;
  return mimeType.split('/').pop()?.toUpperCase() ?? 'FILE';
}

function MetaItem({ label, inverse, children }: { label: string; inverse?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className={inverse ? 'text-xs text-cms-surface/55' : 'text-xs text-cms-muted'}>{label}</dt>
      <dd className={inverse ? 'min-w-0 text-sm text-cms-surface' : 'min-w-0 text-sm text-cms-ink'}>{children}</dd>
    </div>
  );
}

export function CaseWorkspace({ complaint, identity, attachments, updates, history }: CaseWorkspaceProps) {
  const isClosed = complaint.status === 'CLOSED';
  const studentName = identity?.studentName ?? 'Student';

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/dashboard"
        className="-ml-1 inline-flex w-fit items-center gap-1 rounded-md px-1 text-sm font-medium text-cms-muted transition-colors hover:text-cms-indigo"
      >
        <ChevronLeft className="size-4" aria-hidden="true" /> Back to inbox
      </Link>

      <header className="relative isolate flex flex-col gap-6 overflow-hidden rounded-2xl bg-cms-deep p-6 text-cms-surface shadow-[0_18px_40px_-20px_rgba(23,27,77,0.6)] sm:p-8">
        <div className="flex flex-col gap-3">
          <p className="w-fit rounded-md bg-cms-surface/10 px-2 py-1 font-mono text-xs font-medium tracking-wide text-cms-gold ring-1 ring-inset ring-cms-surface/15">
            <span className="sr-only">Tracking reference </span>
            {complaint.trackingNumber}
          </p>
          <h1 className="max-w-3xl text-balance break-words font-display text-2xl font-bold leading-tight tracking-tight text-cms-surface [overflow-wrap:anywhere] sm:text-3xl">
            {complaint.subject}
          </h1>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cms-surface/15 pt-5 sm:grid-cols-4">
          <MetaItem label="Status" inverse>
            <span className="inline-flex w-fit rounded-md bg-cms-surface">
              <StatusBadge status={complaint.status} />
            </span>
          </MetaItem>
          <MetaItem label="Category" inverse>
            <span className="block truncate font-medium">{complaint.categoryName ?? 'Uncategorized'}</span>
          </MetaItem>
          <MetaItem label="Student" inverse>
            <span className="block truncate font-medium">{studentName}</span>
          </MetaItem>
          <MetaItem label="Submitted" inverse>
            <time dateTime={complaint.createdAt} className="flex flex-col">
              <span className="font-medium tabular-nums">
                {formatDate(complaint.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <span className="text-xs text-cms-surface/55">{formatRelativeTime(complaint.createdAt)}</span>
            </time>
          </MetaItem>
        </dl>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <CaseSection id="issue" title="Issue details" description="As written by the student" bodyClassName="px-5 py-5 sm:px-6">
            <p className="max-w-[68ch] whitespace-pre-wrap text-pretty break-words text-[15px] leading-7 text-cms-ink [overflow-wrap:anywhere]">
              {complaint.description}
            </p>
          </CaseSection>

          <CaseSection
            id="attachments"
            title="Attachments"
            description="Secure links expire one minute after this page loads. Refresh to renew them."
            aside={
              attachments.length > 0 ? (
                <span className="rounded-md bg-cms-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-cms-muted">
                  {attachments.length}
                </span>
              ) : undefined
            }
            bodyClassName={attachments.length > 0 ? 'p-0' : undefined}
          >
            {attachments.length === 0 ? (
              <EmptyState compact icon={Paperclip} title="No attachments" description="The student did not attach any evidence." />
            ) : (
              <ul className="divide-y divide-cms-line">
                {attachments.map((attachment) => (
                  <li key={attachment.key} className="flex items-center gap-3 px-5 py-3">
                    <span
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-cms-subtle text-cms-indigo"
                      aria-hidden="true"
                    >
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-cms-ink" title={attachment.fileName}>
                        {attachment.fileName}
                      </p>
                      <p className="text-xs text-cms-muted">
                        {fileKind(attachment.mimeType, attachment.fileName)} · {formatFileSize(attachment.sizeBytes)}
                      </p>
                    </div>
                    {attachment.signedUrl ? (
                      <a
                        href={attachment.signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-cms-line px-3 text-sm font-medium text-cms-ink transition-colors hover:border-cms-indigo/40 hover:text-cms-indigo"
                      >
                        <Download className="size-4" aria-hidden="true" />
                        Open
                        <span className="sr-only"> {attachment.fileName} (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="shrink-0 text-xs text-cms-muted">Unavailable</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CaseSection>

          <CaseSection
            id="updates"
            title="Updates sent to the student"
            description="Everything here is visible on the student’s tracking page."
            aside={
              <span className="inline-flex items-center gap-1 rounded-md bg-cms-subtle px-2 py-0.5 text-[11px] font-medium text-cms-muted">
                <Eye className="size-3" aria-hidden="true" />
                Public
              </span>
            }
          >
            {updates.length === 0 ? (
              <EmptyState
                compact
                icon={MessageSquare}
                title="No updates sent yet"
                description={isClosed ? undefined : 'Use “Message the student” to keep them informed.'}
              />
            ) : (
              <ol className="flex flex-col gap-3">
                {updates.map((update) => (
                  <li key={update.id} className="flex flex-col gap-2 rounded-lg bg-cms-canvas px-4 py-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-cms-muted">
                      <span className="font-medium text-cms-ink">Student Affairs</span>
                      <time dateTime={update.createdAt} className="tabular-nums">
                        {formatDate(update.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </time>
                    </div>
                    <p className="whitespace-pre-wrap text-pretty break-words text-sm leading-relaxed text-cms-ink [overflow-wrap:anywhere]">
                      {update.message}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CaseSection>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-20" aria-label="Case actions">
          <ComplaintStatusPanel complaintId={complaint.id} currentStatus={complaint.status} />
          {!isClosed && <StudentMessagePanel complaintId={complaint.id} />}

          <CaseSection id="student" title="Student">
            <dl className="flex flex-col gap-3.5 text-sm">
              <MetaItem label="Name">
                <span className="font-medium">{identity?.studentName ?? '—'}</span>
              </MetaItem>
              <MetaItem label="Student ID">
                <span className="font-mono">{identity?.studentIdNumber ?? '—'}</span>
              </MetaItem>
              <MetaItem label="Phone">
                {identity?.phone ? (
                  <a href={`tel:${identity.phone}`} className="inline-flex items-center gap-1.5 text-cms-indigo hover:underline">
                    <Phone className="size-3.5" aria-hidden="true" />
                    {identity.phone}
                  </a>
                ) : (
                  <span className="text-cms-muted">Not provided</span>
                )}
              </MetaItem>
              <MetaItem label="Email">
                {identity?.email ? (
                  <a
                    href={`mailto:${identity.email}`}
                    className="inline-flex items-center gap-1.5 break-all text-cms-indigo hover:underline"
                  >
                    <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                    {identity.email}
                  </a>
                ) : (
                  <span className="text-cms-muted">Not provided</span>
                )}
              </MetaItem>
            </dl>
          </CaseSection>

          <StatusHistory entries={history} />
        </aside>
      </div>
    </div>
  );
}
