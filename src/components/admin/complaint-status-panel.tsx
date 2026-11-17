'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  availableStatusTransitions,
  getStatusLabel,
  isLeanStatus,
  STATUS_HINT,
  STATUS_LABEL,
  type LeanComplaintStatus,
} from '@/lib/complaints/status';

interface Props {
  complaintId: string;
  currentStatus: string;
}

export function ComplaintStatusPanel({ complaintId, currentStatus }: Props) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState<LeanComplaintStatus | ''>('');
  const [publicMessage, setPublicMessage] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [statusSaved, setStatusSaved] = useState(false);
  const [messageSaved, setMessageSaved] = useState(false);

  const available = availableStatusTransitions(currentStatus);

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

  async function handlePublicMessage() {
    setMessageLoading(true);
    setMessageError(null);
    setMessageSaved(false);
    try {
      const res = await fetch(`/api/complaints/${complaintId}/updates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: publicMessage }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMessageError(json.error ?? 'Failed to send the message.');
        return;
      }
      setMessageSaved(true);
      setPublicMessage('');
      router.refresh();
    } catch {
      setMessageError('Network error. Please try again.');
    } finally {
      setMessageLoading(false);
    }
  }

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Case actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <section className="space-y-3">
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>
              Current status:{' '}
              <span className="font-semibold text-foreground">{getStatusLabel(currentStatus)}</span>
            </p>
            {isLeanStatus(currentStatus) ? (
              <p className="text-muted-foreground">{STATUS_HINT[currentStatus]}</p>
            ) : (
              <p className="text-muted-foreground">
                This case uses an older workflow state. Its saved value stays unchanged until you
                choose a supported next step.
              </p>
            )}
          </div>

          {available.length === 0 ? (
            <p className="text-xs italic text-muted-foreground">
              {currentStatus === 'CLOSED'
                ? 'This complaint is closed.'
                : 'This older workflow value has no supported transition in the current database rules.'}
            </p>
          ) : (
            <>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-foreground">Choose next status</legend>
                <div className="flex flex-wrap gap-2">
                  {available.map((status) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={selectedStatus === status}
                      onClick={() => setSelectedStatus(status === selectedStatus ? '' : status)}
                      className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        selectedStatus === status
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-foreground hover:border-primary/50'
                      }`}
                    >
                      {STATUS_LABEL[status]}
                    </button>
                  ))}
                </div>
              </fieldset>

              {selectedStatus && (
                <Button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={statusLoading}
                  className="min-h-11 w-full"
                >
                  {statusLoading ? (
                    <>
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      Updating…
                    </>
                  ) : (
                    `Move to ${STATUS_LABEL[selectedStatus]}`
                  )}
                </Button>
              )}
              {statusError && <InlineMessage error>{statusError}</InlineMessage>}
              {statusSaved && <InlineMessage>Complaint status updated.</InlineMessage>}
            </>
          )}
        </section>

        {currentStatus !== 'CLOSED' && (
          <section className="space-y-3 border-t border-border pt-5">
            <div>
              <Label htmlFor="publicMessage" className="text-sm font-medium text-foreground">
                Message to student{' '}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <p
                id="public-message-description"
                className="mt-1 text-xs leading-relaxed text-muted-foreground"
              >
                This is visible to the student on their tracking page. Avoid including private
                internal notes.
              </p>
            </div>
            <Textarea
              id="publicMessage"
              aria-describedby="public-message-description"
              placeholder="Write a clear, helpful update for the student."
              rows={4}
              maxLength={2000}
              value={publicMessage}
              onChange={(event) => setPublicMessage(event.target.value)}
              className="resize-y text-sm"
            />
            {messageError && <InlineMessage error>{messageError}</InlineMessage>}
            {messageSaved && <InlineMessage>Message sent to the student.</InlineMessage>}
            <Button
              type="button"
              variant="outline"
              onClick={handlePublicMessage}
              disabled={messageLoading || publicMessage.trim().length < 10}
              className="min-h-11 w-full"
            >
              {messageLoading ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Sending…
                </>
              ) : (
                'Send student message'
              )}
            </Button>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

function InlineMessage({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <div
      role={error ? 'alert' : 'status'}
      aria-live={error ? 'assertive' : 'polite'}
      className={`flex items-center gap-2 rounded border p-3 text-sm ${
        error
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
      }`}
    >
      {error ? (
        <AlertCircle className="size-3.5 shrink-0" />
      ) : (
        <CheckCircle className="size-3.5 shrink-0" />
      )}
      {children}
    </div>
  );
}
