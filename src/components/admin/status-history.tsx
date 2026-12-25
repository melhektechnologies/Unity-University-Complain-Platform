import { History } from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { getStatusLabel, toPublicStatus } from '@/lib/complaints/status';
import { STATUS_TONE } from './status-styles';
import { CaseSection } from './case-section';
import { EmptyState } from './empty-state';

export type HistoryEntry = {
  id: string;
  from_status: string | null;
  to_status: string;
  created_at: string;
};

export function StatusHistory({ entries }: { entries: HistoryEntry[] }) {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <CaseSection id="status-history" title="Status history">
      {sorted.length === 0 ? (
        <EmptyState compact icon={History} title="No status changes yet" />
      ) : (
        <ol className="relative flex flex-col gap-4">
          <span className="absolute bottom-2 left-[5px] top-2 w-px bg-cms-line" aria-hidden="true" />
          {sorted.map((entry) => {
            const tone = STATUS_TONE[toPublicStatus(entry.to_status)];
            return (
              <li key={entry.id} className="relative flex gap-3 pl-0">
                <span
                  className={cn('relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-cms-surface', tone.dot)}
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-[15px] text-cms-ink">
                    {entry.from_status ? (
                      <>
                        <span className="text-cms-muted">{getStatusLabel(entry.from_status)}</span>
                        <span className="text-cms-muted" aria-hidden="true">{' → '}</span>
                        <span className="sr-only"> to </span>
                        <span className="font-medium">{getStatusLabel(entry.to_status)}</span>
                      </>
                    ) : (
                      <>
                        Set to <span className="font-medium">{getStatusLabel(entry.to_status)}</span>
                      </>
                    )}
                  </p>
                  <time dateTime={entry.created_at} className="text-sm text-cms-muted">
                    {formatDate(entry.created_at, { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
                    {formatRelativeTime(entry.created_at)}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </CaseSection>
  );
}
