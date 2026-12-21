'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  availableStatusTransitions,
  isLeanStatus,
  STATUS_HINT,
  STATUS_LABEL,
  STATUS_TIMELINE,
  timelineIndex,
  toPublicStatus,
  type PublicComplaintStatus,
} from '@/lib/complaints/status';
import { StatusBadge } from './status-badge';
import { STATUS_TONE } from './status-styles';
import { InlineMessage } from './inline-message';

const ACTION_LABEL: Partial<Record<PublicComplaintStatus, string>> = {
  UNDER_REVIEW: 'Start review',
  RESOLVED: 'Mark as solved',
  CLOSED: 'Close case',
};

export function ComplaintStatusPanel({ complaintId, currentStatus }: { complaintId: string; currentStatus: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const available = availableStatusTransitions(currentStatus);
  const primary = available[0];
  const canCloseDirectly = available.includes('CLOSED') && primary !== 'CLOSED';
  const publicStatus = toPublicStatus(currentStatus);
  const currentIndex = timelineIndex(publicStatus);

  async function updateStatus(status: PublicComplaintStatus) {
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch('/api/complaints/' + complaintId + '/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toStatus: status }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error ?? 'Failed to update status.');
        return;
      }
      setConfirmClose(false);
      setSaved(true);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function chooseStatus(status: PublicComplaintStatus) {
    setError(null);
    setSaved(false);
    if (status === 'CLOSED') {
      setConfirmClose(true);
    } else {
      void updateStatus(status);
    }
  }

  return (
    <section aria-labelledby="status-panel-heading" className="overflow-hidden rounded-xl border border-cms-line bg-cms-surface shadow-[0_1px_2px_rgba(23,35,63,0.04)]">
      <header className="flex items-center justify-between gap-3 border-b border-cms-line px-5 py-4">
        <h2 id="status-panel-heading" className="text-sm font-semibold text-cms-ink">Case status</h2>
        <StatusBadge status={currentStatus} />
      </header>
      <div className="flex flex-col gap-4 px-5 py-4">
        <ol className="grid grid-cols-4 gap-1.5" aria-label="Case progress">
          {STATUS_TIMELINE.map((step, index) => {
            const reached = index <= currentIndex;
            const isCurrent = index === currentIndex;
            return (
              <li key={step} className="flex flex-col gap-1.5" aria-current={isCurrent ? 'step' : undefined}>
                <span className={cn('h-1 rounded-full', reached ? STATUS_TONE[publicStatus].bar : 'bg-cms-line')} aria-hidden="true" />
                <span className={cn('text-[11px] leading-tight', isCurrent ? 'font-semibold text-cms-ink' : 'text-cms-muted')}>
                  {STATUS_LABEL[step]}
                  <span className="sr-only">{isCurrent ? ' (current)' : reached ? ' (completed)' : ''}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm leading-relaxed text-cms-muted">
          {isLeanStatus(currentStatus) ? STATUS_HINT[currentStatus] : 'This case uses an older status. Choose an available next step below.'}
        </p>
        {confirmClose ? (
          <div className="flex flex-col gap-3 rounded-lg border border-cms-line bg-cms-canvas p-3">
            <p className="text-sm font-medium text-cms-ink">Close this case?</p>
            <p className="text-xs leading-relaxed text-cms-muted">A closed case cannot be changed here.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={loading} onClick={() => void updateStatus('CLOSED')}
                className="min-h-10 rounded-lg bg-cms-indigo px-3 text-sm font-medium text-cms-surface hover:bg-cms-indigo-hover disabled:opacity-60">
                {loading ? 'Closing…' : 'Confirm close'}
              </button>
              <button type="button" disabled={loading} onClick={() => setConfirmClose(false)}
                className="min-h-10 rounded-lg border border-cms-line px-3 text-sm font-medium text-cms-ink hover:bg-cms-subtle">
                Cancel
              </button>
            </div>
          </div>
        ) : primary ? (
          <div className="flex flex-col gap-2">
            <button type="button" disabled={loading} onClick={() => chooseStatus(primary)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-cms-indigo px-4 text-sm font-medium text-cms-surface hover:bg-cms-indigo-hover disabled:opacity-60">
              {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
              {loading ? 'Updating…' : ACTION_LABEL[primary]}
            </button>
            {canCloseDirectly && (
              <button type="button" disabled={loading} onClick={() => chooseStatus('CLOSED')}
                className="min-h-10 rounded-lg px-3 text-sm font-medium text-cms-muted hover:bg-cms-subtle hover:text-cms-ink">
                Close without marking solved
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-cms-line bg-cms-subtle px-3 py-2.5 text-sm text-cms-muted">
            <Check className="size-4 shrink-0" aria-hidden="true" />
            {currentStatus === 'CLOSED' ? 'This case is closed.' : 'No status changes are available for this case.'}
          </div>
        )}
        <div aria-live="polite" className="empty:hidden">
          {error && <InlineMessage error>{error}</InlineMessage>}
          {saved && <InlineMessage>Case status updated.</InlineMessage>}
        </div>
      </div>
    </section>
  );
}
