import { Search } from 'lucide-react';

export function GlobalSearch() {
  return (
    <form action="/admin/dashboard" method="get" role="search" className="relative hidden w-full max-w-xs md:block">
      <label htmlFor="cms-global-search" className="sr-only">
        Search complaints by tracking number or student ID
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cms-muted" aria-hidden="true" />
      <input
        id="cms-global-search"
        name="q"
        type="search"
        maxLength={80}
        autoComplete="off"
        placeholder="Tracking number or student ID"
        className="h-10 w-full rounded-lg border border-cms-line bg-cms-canvas pl-9 pr-3 text-[15px] text-cms-ink placeholder:text-cms-muted transition-colors focus:border-cms-indigo/50 focus:bg-cms-surface focus-visible:ring-2 focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0"
      />
    </form>
  );
}
