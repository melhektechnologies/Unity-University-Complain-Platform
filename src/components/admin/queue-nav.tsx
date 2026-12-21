'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { COMPLAINT_STATUSES, STATUS_LABEL, isLeanStatus, type PublicComplaintStatus } from '@/lib/complaints/status';
import { STATUS_TONE } from './status-styles';

type QueueNavProps = { pathname: string; onNavigate?: () => void };

function QueueLinks({ pathname, onNavigate, activeStatus }: QueueNavProps & { activeStatus: PublicComplaintStatus | '' | null }) {
  const onInbox = pathname.startsWith('/admin/dashboard');
  const onCase = pathname.startsWith('/admin/complaints');
  const allActive = onCase || (onInbox && activeStatus === '');

  const itemClass = (active: boolean) =>
    cn(
      'relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep',
      active ? 'bg-cms-surface/10 text-cms-surface' : 'text-cms-surface/65 hover:bg-cms-surface/5 hover:text-cms-surface'
    );

  return (
    <ul className="flex flex-col gap-0.5">
      <li>
        <Link href="/admin/dashboard" onClick={onNavigate} aria-current={allActive ? 'page' : undefined} className={itemClass(allActive)}>
          {allActive && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-cms-gold" aria-hidden="true" />}
          <Inbox className={cn('size-4', allActive ? 'text-cms-gold' : 'text-cms-surface/55')} aria-hidden="true" />
          All complaints
        </Link>
      </li>
      {COMPLAINT_STATUSES.map((status) => {
        const active = onInbox && activeStatus === status;
        return (
          <li key={status}>
            <Link
              href={`/admin/dashboard?status=${status}`}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={itemClass(active)}
            >
              {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-cms-gold" aria-hidden="true" />}
              <span className="flex size-4 items-center justify-center" aria-hidden="true">
                <span className={cn('size-2 rounded-full', STATUS_TONE[status].dot)} />
              </span>
              {STATUS_LABEL[status]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function QueueLinksWithParams(props: QueueNavProps) {
  const searchParams = useSearchParams();
  const requested = searchParams?.get('status') ?? '';
  const activeStatus: PublicComplaintStatus | '' = isLeanStatus(requested) ? requested : '';
  return <QueueLinks {...props} activeStatus={activeStatus} />;
}

export function QueueNav(props: QueueNavProps) {
  return (
    <Suspense fallback={<QueueLinks {...props} activeStatus={null} />}>
      <QueueLinksWithParams {...props} />
    </Suspense>
  );
}
