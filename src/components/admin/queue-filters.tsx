import Link from 'next/link';
import { Search, X } from 'lucide-react';

type Category = { id: string; name: string };

export type ActiveFilter = { key: string; label: string; removeHref: string };

export function QueueFilters({
  queryText,
  categoryId,
  activeStatus,
  categories,
  activeFilters,
}: {
  queryText: string;
  categoryId: string;
  activeStatus: string;
  categories: Category[];
  activeFilters: ActiveFilter[];
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-cms-line p-4">
      <form
        action="/admin/dashboard"
        method="GET"
        role="search"
        className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_220px_auto]"
      >
        {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
        <label className="relative block">
          <span className="sr-only">Search tracking reference or student ID</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cms-muted"
            aria-hidden="true"
          />
          <input
            id="inbox-search"
            type="search"
            name="q"
            defaultValue={queryText}
            placeholder="Tracking reference or exact student ID"
            maxLength={80}
            className="h-10 w-full rounded-lg border border-cms-line bg-cms-surface pl-9 pr-3 text-sm text-cms-ink placeholder:text-cms-muted/80 transition-colors hover:border-cms-indigo/30 focus-visible:border-cms-indigo focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0"
          />
        </label>
        <label className="block">
          <span className="sr-only">Filter by category</span>
          <select
            name="category"
            defaultValue={categoryId}
            className="h-10 w-full rounded-lg border border-cms-line bg-cms-surface px-3 text-sm text-cms-ink transition-colors hover:border-cms-indigo/30 focus-visible:border-cms-indigo focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cms-indigo px-4 text-sm font-medium text-cms-surface transition-colors hover:bg-cms-indigo-hover"
        >
          <Search className="size-4" aria-hidden="true" />
          Search
        </button>
      </form>

      {activeFilters.some((filter) => filter.key !== 'status') && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-cms-muted">Filtered by</span>
          {activeFilters.filter((filter) => filter.key !== 'status').map((filter) => (
            <Link
              key={filter.key}
              href={filter.removeHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-cms-indigo/20 bg-cms-indigo/5 py-1 pl-2.5 pr-1.5 font-medium text-cms-indigo transition-colors hover:border-cms-indigo/40 hover:bg-cms-indigo/10"
            >
              {filter.label}
              <X className="size-3" aria-hidden="true" />
              <span className="sr-only">Remove filter</span>
            </Link>
          ))}
          <Link
            href="/admin/dashboard"
            className="ml-1 font-medium text-cms-muted underline-offset-4 hover:text-cms-ink hover:underline"
          >
            Clear all
          </Link>
        </div>
      )}
    </div>
  );
}
