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

const DAY_MS = 24 * 60 * 60 * 1000;

function AgeChip({ status, createdAt }: { status: string; createdAt: string }) {
  const publicStatus = toPublicStatus(status);
  if (publicStatus !== 'NEW' && publicStatus !== 'UNDER_REVIEW') return null;
  const days = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / DAY_MS));
  const label =
    publicStatus === 'NEW'
      ? days === 0
        ? 'New today'
        : `Waiting ${days}d`
      : days === 0
        ? 'Open today'
        : `Open ${days}d`;
  return (
    <span className="inline-flex h-6 w-fit items-center whitespace-nowrap rounded-md bg-cms-subtle px-2 text-[13px] font-medium tabular-nums text-cms-muted">
      {label}
    </span>
  );
}

const rowFocusClass =
  'has-[a:focus-visible]:bg-cms-canvas has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-cms-indigo';

export function ComplaintQueue({ items }: { items: QueueItem[] }) {
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse text-left lg:table">
        <caption className="sr-only">Complaints, newest first</caption>
        <colgroup>
          <col className="w-[22%]" />
          <col />
          <col className="w-[13%]" />
          <col className="w-[13%]" />
          <col className="w-[11%]" />
          <col className="w-10" />
        </colgroup>
        <thead>
          <tr className="border-b border-cms-line bg-cms-canvas/70 text-xs font-semibold uppercase tracking-[0.08em] text-cms-muted">
            <th scope="col" className="py-3 pl-5 pr-3 font-medium">Student</th>
            <th scope="col" className="px-3 py-3 font-medium">Complaint</th>
            <th scope="col" className="px-3 py-3 font-medium">Reference</th>
            <th scope="col" className="px-3 py-3 font-medium">Status</th>
            <th scope="col" className="px-3 py-3 font-medium">Received</th>
            <th scope="col" className="py-3 pr-4"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isNew = toPublicStatus(item.status) === 'NEW';
            return (
              <tr
                key={item.id}
                className={cn(
                  'group relative border-b border-cms-line transition-colors last:border-0 hover:bg-cms-canvas',
                  rowFocusClass
                )}
              >
                <td className="relative py-4 pl-5 pr-3 align-middle">
                  {isNew && <span className="absolute inset-y-0 left-0 w-[3px] bg-cms-indigo" aria-hidden="true" />}
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-cms-ink">{item.studentName ?? 'Student'}</p>
                    <p className="truncate font-mono text-sm text-cms-muted">{item.studentIdNumber ?? 'ID unavailable'}</p>
                  </div>
                </td>
                <td className="px-3 py-4 align-middle">
                  <div className="flex min-w-0 items-center gap-2">
                    {isNew && <span className="sr-only">Awaiting first review: </span>}
                    <Link
                      href={`/admin/complaints/${item.id}`}
                      title={item.subject}
                      className={cn(
                        'block min-w-0 truncate text-[15px] text-cms-ink after:absolute after:inset-0 after:content-[\'\'] focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-cms-indigo',
                        isNew ? 'font-semibold' : 'font-medium'
                      )}
                    >
                      {item.subject}
                    </Link>
                  </div>
                  <p className="truncate text-sm text-cms-muted">{item.categoryName ?? 'Uncategorized'}</p>
                </td>
                <td className="px-3 py-4 align-middle">
                  <span className="block truncate font-mono text-sm text-cms-ink">{item.trackingNumber}</span>
                </td>
                <td className="px-3 py-4 align-middle">
                  <div className="flex flex-col items-start gap-1.5">
                    <StatusBadge status={item.status} />
                    <AgeChip status={item.status} createdAt={item.createdAt} />
                  </div>
                </td>
                <td className="px-3 py-4 align-middle">
                  <time dateTime={item.createdAt} className="flex flex-col">
                    <span className="text-[15px] tabular-nums text-cms-ink">
                      {formatDate(item.createdAt, { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="text-sm text-cms-muted">{formatRelativeTime(item.createdAt)}</span>
                  </time>
                </td>
                <td className="py-4 pr-4 align-middle">
                  <ChevronRight
                    className="size-4 text-cms-muted transition-all group-hover:translate-x-0.5 group-hover:text-cms-indigo"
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
                className="flex flex-col gap-2 px-4 py-4 transition-colors hover:bg-cms-canvas focus-visible:bg-cms-canvas focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cms-indigo focus-visible:ring-0 focus-visible:ring-offset-0 sm:px-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-cms-ink">{item.studentName ?? 'Student'}</p>
                    <p className="truncate font-mono text-sm text-cms-muted">{item.studentIdNumber ?? 'ID unavailable'}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p
                  className={cn(
                    'text-[15px] leading-snug text-cms-ink',
                    isNew ? 'font-semibold' : 'font-medium'
                  )}
                >
                  {isNew && <span className="sr-only">Awaiting first review: </span>}
                  <span className="line-clamp-2 break-words">{item.subject}</span>
                </p>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-cms-muted">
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
