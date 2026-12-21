'use client';

import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function GlobalSearch() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <form action="/admin/dashboard" method="get" role="search" className="relative hidden w-full max-w-xs md:block">
      <label htmlFor="cms-global-search" className="sr-only">
        Search by tracking reference or student ID
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cms-muted" aria-hidden="true" />
      <input
        ref={inputRef}
        id="cms-global-search"
        name="q"
        type="search"
        maxLength={80}
        autoComplete="off"
        placeholder="Reference or student ID"
        className="h-9 w-full rounded-lg border border-cms-line bg-cms-canvas pl-9 pr-9 text-sm text-cms-ink placeholder:text-cms-muted/80 transition-colors focus:border-cms-indigo/50 focus:bg-cms-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-cms-indigo/20 focus-visible:ring-offset-0"
      />
      <kbd
        className="pointer-events-none absolute right-2 top-1/2 inline-flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded border border-cms-line bg-cms-surface px-1 font-sans text-[11px] font-medium text-cms-muted"
        aria-hidden="true"
      >
        /
      </kbd>
    </form>
  );
}
