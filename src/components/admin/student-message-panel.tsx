'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Loader2, Send } from 'lucide-react';
import { InlineMessage } from './inline-message';

const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;

export function StudentMessagePanel({ complaintId }: { complaintId: string }) {
  const router = useRouter();
  const [publicMessage, setPublicMessage] = useState('');
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [messageSaved, setMessageSaved] = useState(false);
  const trimmedLength = publicMessage.trim().length;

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
    <section
      aria-labelledby="student-message-heading"
      className="overflow-hidden rounded-xl border border-cms-line bg-cms-surface shadow-[0_1px_2px_rgba(23,35,63,0.04)]"
    >
      <header className="flex flex-col gap-1 border-b border-cms-line px-5 py-4">
        <h2 id="student-message-heading" className="text-base font-semibold text-cms-ink">
          Message the student
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-cms-muted">
          <Eye className="size-4 shrink-0" aria-hidden="true" />
          Visible to the student on their tracking page
        </p>
      </header>
      <div className="flex flex-col gap-3 px-5 py-4">
        <label htmlFor="publicMessage" className="sr-only">
          Message to student
        </label>
        <textarea
          id="publicMessage"
          placeholder="Write a clear, respectful update for the student…"
          rows={4}
          maxLength={MAX_LENGTH}
          value={publicMessage}
          onChange={(event) => {
            setPublicMessage(event.target.value);
            if (messageSaved) setMessageSaved(false);
          }}
          aria-describedby="publicMessage-hint"
          className="min-h-28 w-full resize-y rounded-lg border border-cms-line bg-cms-surface px-3 py-2.5 text-base leading-relaxed text-cms-ink placeholder:text-cms-muted transition-colors hover:border-cms-indigo/30 focus-visible:border-cms-indigo focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0"
        />
        <div id="publicMessage-hint" className="flex items-center justify-between gap-3 text-sm text-cms-muted">
          <span>{trimmedLength < MIN_LENGTH ? `At least ${MIN_LENGTH} characters` : 'Ready to send'}</span>
          <span className="tabular-nums">
            {publicMessage.length}/{MAX_LENGTH}
          </span>
        </div>

        <div aria-live="polite" className="empty:hidden">
          {messageError && <InlineMessage error>{messageError}</InlineMessage>}
          {messageSaved && <InlineMessage>Message sent to the student.</InlineMessage>}
        </div>

        <button
          type="button"
          onClick={handlePublicMessage}
          disabled={messageLoading || trimmedLength < MIN_LENGTH}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-cms-indigo/40 bg-cms-surface px-4 text-[15px] font-semibold text-cms-indigo transition-colors hover:border-cms-indigo hover:bg-cms-indigo/5 disabled:cursor-not-allowed disabled:border-cms-line disabled:text-cms-muted disabled:hover:bg-cms-surface"
        >
          {messageLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              Send to student
            </>
          )}
        </button>
      </div>
    </section>
  );
}
