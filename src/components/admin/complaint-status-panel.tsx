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
  type LeanComplaintStatus,
} from '@/lib/complaints/status';
import { StatusBadge } from './status-badge';
import { STATUS_TONE } from './status-styles';
import { InlineMessage } from './inline-message';

interface Props {
  complaintId: string;
  currentStatus: string;
}

export function ComplaintStatusPanel({ complaintId, currentStatus }: Props) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState<LeanComplaintStatus | ''>('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSaved, setStatusSaved] = useState(false);

  const available = availableStatusTransitions(currentStatus);
  const publicStatus = toPublicStatus(currentStatus);
  const currentIndex = timelineIndex(publicStatus);

  async function handleStatusUpdate() {
    if (!selectedStatus) return;
    setStatusLoading(true);
    setStatusError(null);
    setStatusSaved(false);
    try {
      const res = await fetch(`/api/complaints/${complaintId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toStatus: selectedStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatusError(json.error ?? 'Failed to update status.');
        return;
      }
      setStatusSaved(true);
      setSelectedStatus('');
      router.refresh();
    } catch {
      setStatusError('Network error. Please try again.');
    } finally {
      setStatusLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="status-panel-heading"
      className="overflow-hidden rounded-xl border border-cms-line bg-cms-surface shadow-[0_1px_2px_rgba(23,35,63,0.04)]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-cms-line px-5 py-4">
        <h2 id="status-panel-heading" className="text-sm font-semibold text-cms-ink">
          Case status
        </h2>
        <StatusBadge status={currentStatus} />
      </header>

      <div className="flex flex-col gap-5 px-5 py-4">
        <ol className="grid grid-cols-4 gap-1.5" aria-label="Case progress">
          {STATUS_TIMELINE.map((step, index) => {
            const reached = index <= currentIndex;
            const isCurrent = index === currentIndex;
            return (
              <li key={step} className="flex flex-col gap-1.5" aria-current={isCurrent ? 'step' : undefined}>
                <span
                  className={cn('h-1 rounded-full', reached ? STATUS_TONE[publicStatus].bar : 'bg-cms-line')}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    'text-[11px] leading-tight',
                    isCurrent ? 'font-semibold text-cms-ink' : reached ? 'text-cms-muted' : 'text-cms-muted/60'
                  )}
                >
                  {STATUS_LABEL[step]}
                  <span className="sr-only">{isCurrent ? ' (current)' : reached ? ' (completed)' : ''}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <p className="text-pretty text-sm leading-relaxed text-cms-muted">
          {isLeanStatus(currentStatus)
            ? STATUS_HINT[currentStatus]
            : 'This case uses an older workflow state. Its saved value stays unchanged until you choose a supported next step.'}
        </p>

        {available.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-cms-line bg-cms-subtle px-3 py-2.5 text-sm text-cms-muted">
            <Check className="size-4 shrink-0" aria-hidden="true" />
            {currentStatus === 'CLOSED'
              ? 'This case is closed. No further status changes are available.'
              : 'This older workflow value has no supported transition in the current database rules.'}
          </div>
        ) : (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-cms-muted">
              Move case to
            </legend>
            <div className="flex flex-col gap-2">
              {available.map((status) => {
                const isSelected = selectedStatus === status;
                const tone = STATUS_TONE[status];
                return (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedStatus(isSelected ? '' : status);
                      setStatusSaved(false);
                      setStatusError(null);
                    }}
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-lg border px-3 text-left text-sm transition-colors',
                      isSelected
                        ? 'border-cms-indigo bg-cms-indigo/5 text-cms-ink'
                        : 'border-cms-line text-cms-ink hover:border-cms-indigo/40 hover:bg-cms-subtle/60'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex size-4 shrink-0 items-center justify-center rounded-full border',
                        isSelected ? 'border-cms-indigo bg-cms-indigo text-cms-surface' : 'border-cms-line'
                      )}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="size-3" />}
                    </span>
                    <span className={cn('size-2 rounded-full', tone.dot)} aria-hidden="true" />
                    <span className="font-medium">{STATUS_LABEL[status]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={!selectedStatus || statusLoading}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-cms-indigo px-4 text-sm font-medium text-cms-surface transition-colors hover:bg-cms-indigo-hover disabled:cursor-not-allowed disabled:bg-cms-line disabled:text-cms-muted"
            >
              {statusLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Updating…
                </>
              ) : selectedStatus ? (
                <>
                  Move to {STATUS_LABEL[selectedStatus]}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              ) : (
                'Select a next step'
              )}
            </button>
          </fieldset>
        )}

        <div aria-live="polite" className="empty:hidden">
          {statusError && <InlineMessage error>{statusError}</InlineMessage>}
          {statusSaved && <InlineMessage>Case status updated.</InlineMessage>}
        </div>
      </div>
    </section>
  );
}
