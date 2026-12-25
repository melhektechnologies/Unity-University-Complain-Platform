import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

export function QueueNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const inWorkspace = pathname.startsWith('/admin/dashboard') || pathname.startsWith('/admin/complaints');
  return (
    <Link
      href="/admin/dashboard"
      onClick={onNavigate}
      aria-current={pathname.startsWith('/admin/dashboard') ? 'page' : undefined}
      className={cn(
        'relative flex min-h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep',
        inWorkspace
          ? 'bg-cms-surface/10 text-cms-surface'
          : 'text-cms-surface/80 hover:bg-cms-surface/5 hover:text-cms-surface'
      )}
    >
      {inWorkspace && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-cms-gold" aria-hidden="true" />}
      <Inbox className="size-4 text-cms-gold" aria-hidden="true" />
      Complaint inbox
    </Link>
  );
}
