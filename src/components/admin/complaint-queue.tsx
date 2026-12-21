import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { toPublicStatus } from '@/lib/complaints/status';
import { StatusBadge } from './status-badge';

export type QueueItem = {
  id: string;
  trackingNumber: string;
  subject: string;
  status: string;
  createdAt: string;
  categoryName: string | null;
  studentName: string | null;
  studentIdNumber: string | null;
};

function initialsOf(name: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function secondaryDate(value: string): string {
  const date = new Date(value);
  return Date.now() - date.getTime() < WEEK_MS ? formatRelativeTime(value) : String(date.getFullYear());
}

function StudentAvatar({ name }: { name: string | null }) {
  return (
    <span
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-cms-subtle text-[11px] font-semibold text-cms-indigo ring-1 ring-inset ring-cms-line"
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

function AgeChip({ status, createdAt }: { status: string; createdAt: string }) {
  const publicStatus = toPublicStatus(status);
  if (publicStatus !== 'NEW' && publicStatus !== 'UNDER_REVIEW') return null;
  const days = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / DAY_MS));
  const tone =
    days >= 7
      ? 'bg-red-50 text-red-700 ring-red-200'
      : days >= 3
        ? 'bg-amber-50 text-amber-800 ring-amber-200'
        : 'bg-cms-subtle text-cms-muted ring-cms-line';
  return (
    <span
      className={cn(
        'inline-flex h-5 w-fit items-center whitespace-nowrap rounded px-1.5 text-[11px] font-medium tabular-nums ring-1 ring-inset',
        tone
      )}
    >
      {publicStatus === 'NEW' ? (days === 0 ? 'New today' : `Waiting ${days}d`) : (days === 0 ? 'Open today' : `Open ${days}d`)}
    </span>
  );
}

function NewMarker() {
  return (
    <>
      <span className="size-1.5 shrink-0 rounded-full bg-[#4F4BC9]" aria-hidden="true" />
      <span className="sr-only">Awaiting first review: </span>
    </>
  );
}

export function ComplaintQueue({ items }: { items: QueueItem[] }) {
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse text-left lg:table">
        <caption className="sr-only">Complaints, newest first</caption>
        <colgroup>
          <col className="w-[22%]" />
          <col />
          <col className="w-[13%]" />
          <col className="w-[12%]" />
          <col className="w-[10%]" />
          <col className="w-10" />
        </colgroup>
        <thead>
          <tr className="border-b border-cms-line bg-cms-canvas/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-cms-muted">
            <th scope="col" className="py-2.5 pl-5 pr-3 font-medium">Student</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Subject</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Reference</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
            <th scope="col" className="px-3 py-2.5 font-medium">Received</th>
            <th scope="col" className="py-2.5 pr-4"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isNew = toPublicStatus(item.status) === 'NEW';
            return (
              <tr
                key={item.id}
                className="group relative border-b border-cms-line transition-colors last:border-0 hover:bg-cms-canvas has-[a:focus-visible]:bg-cms-canvas"
              >
                <td className="relative py-3.5 pl-5 pr-3 align-middle">
                  {isNew && <span className="absolute inset-y-0 left-0 w-[3px] bg-[#4F4BC9]" aria-hidden="true" />}
                  <div className="flex min-w-0 items-center gap-3">
                    <StudentAvatar name={item.studentName} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-cms-ink">{item.studentName ?? 'Student'}</p>
                      <p className="truncate font-mono text-xs text-cms-muted">{item.studentIdNumber ?? 'ID unavailable'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <div className="flex min-w-0 items-center gap-2">
                    {isNew && <NewMarker />}
                    <Link
                      href={`/admin/complaints/${item.id}`}
                      title={item.subject}
                      className={cn(
                        'block min-w-0 truncate text-sm text-cms-ink after:absolute after:inset-0 after:content-[\'\'] focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-cms-indigo',
                        isNew ? 'font-semibold' : 'font-medium'
                      )}
                    >
                      {item.subject}
                    </Link>
                  </div>
                  <p className={cn('truncate text-xs text-cms-muted', isNew && 'pl-3.5')}>
                    {item.categoryName ?? 'Uncategorized'}
                  </p>
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <span className="block truncate font-mono text-xs text-cms-ink/80">{item.trackingNumber}</span>
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <div className="flex flex-col gap-1.5">
                    <StatusBadge status={item.status} />
                    <AgeChip status={item.status} createdAt={item.createdAt} />
                  </div>
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <time dateTime={item.createdAt} className="flex flex-col">
                    <span className="text-sm tabular-nums text-cms-ink">
                      {formatDate(item.createdAt, { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="text-xs text-cms-muted">{secondaryDate(item.createdAt)}</span>
                  </time>
                </td>
                <td className="py-3.5 pr-4 align-middle">
                  <ChevronRight
                    className="size-4 text-cms-line transition-all group-hover:translate-x-0.5 group-hover:text-cms-indigo"
                    aria-hidden="true"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="divide-y divide-cms-line lg:hidden">
        {items.map((item) => {
          const isNew = toPublicStatus(item.status) === 'NEW';
          return (
            <li key={item.id}>
              <Link
                href={`/admin/complaints/${item.id}`}
                className="flex flex-col gap-2 px-4 py-4 transition-colors hover:bg-cms-canvas focus-visible:bg-cms-canvas focus-visible:ring-inset focus-visible:ring-offset-0 sm:px-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <StudentAvatar name={item.studentName} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-cms-ink">{item.studentName ?? 'Student'}</p>
                      <p className="truncate font-mono text-xs text-cms-muted">{item.studentIdNumber ?? 'ID unavailable'}</p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p
                  className={cn(
                    'flex items-baseline gap-2 text-sm leading-snug text-cms-ink',
                    isNew ? 'font-semibold' : 'font-medium'
                  )}
                >
                  {isNew && <span className="relative -top-0.5 inline-flex"><NewMarker /></span>}
                  <span className="line-clamp-2 break-words">{item.subject}</span>
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-cms-muted">
                  <span className="font-mono">{item.trackingNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.categoryName ?? 'Uncategorized'}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={item.createdAt}>{formatRelativeTime(item.createdAt)}</time>
                </p>
                <AgeChip status={item.status} createdAt={item.createdAt} />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
