import Link from 'next/link';
import { Search, X } from 'lucide-react';

type Category = { id: string; name: string };

export type ActiveFilter = { key: string; label: string; removeHref: string };

const fieldClass =
  'h-11 w-full rounded-lg border border-cms-line bg-cms-surface text-[15px] text-cms-ink transition-colors hover:border-cms-indigo/30 focus-visible:border-cms-indigo focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0';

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
    <div className="flex flex-col gap-3 border-b border-cms-line p-4 sm:p-5">
      <form
        action="/admin/dashboard"
        method="GET"
        role="search"
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end"
      >
        {activeStatus && <input type="hidden" name="status" value={activeStatus} />}
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-cms-ink">Search complaints</span>
          <span className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cms-muted"
              aria-hidden="true"
            />
            <input
              id="inbox-search"
              type="search"
              name="q"
              defaultValue={queryText}
              placeholder="Tracking number or student ID"
              maxLength={80}
              className={`${fieldClass} pl-9 pr-3 placeholder:text-cms-muted`}
            />
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-cms-ink">Category</span>
          <select name="category" defaultValue={categoryId} className={`${fieldClass} px-3`}>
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
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-cms-indigo px-5 text-[15px] font-semibold text-cms-surface transition-colors hover:bg-cms-indigo-hover"
        >
          <Search className="size-4" aria-hidden="true" />
          Search
        </button>
      </form>

      {activeFilters.some((filter) => filter.key !== 'status') && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-cms-muted">Filtered by</span>
          {activeFilters
            .filter((filter) => filter.key !== 'status')
            .map((filter) => (
              <Link
                key={filter.key}
                href={filter.removeHref}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-cms-indigo/25 bg-cms-indigo/5 py-1 pl-3 pr-2 font-medium text-cms-indigo transition-colors hover:border-cms-indigo/50 hover:bg-cms-indigo/10"
              >
                {filter.label}
                <X className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Remove filter</span>
              </Link>
            ))}
          <Link
            href="/admin/dashboard"
            className="ml-1 inline-flex min-h-9 items-center font-medium text-cms-muted underline-offset-4 hover:text-cms-ink hover:underline"
          >
            Clear all
          </Link>
        </div>
      )}
    </div>
  );
}
