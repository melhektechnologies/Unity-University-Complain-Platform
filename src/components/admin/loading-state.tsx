function Bar({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-cms-line/70 ${className}`} />;
}

export function InboxLoadingState() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading complaint inbox…</span>
      <div className="flex flex-col gap-2">
        <Bar className="h-4 w-32" />
        <Bar className="h-9 w-64 max-w-full" />
        <Bar className="h-4 w-80 max-w-full" />
      </div>
      <div className="overflow-hidden rounded-2xl border border-cms-line bg-cms-surface">
        <div className="flex gap-4 border-b border-cms-line px-5 py-4">
          <Bar className="h-6 w-28" />
          <Bar className="h-6 w-24" />
          <Bar className="h-6 w-24" />
        </div>
        <div className="flex flex-col gap-3 border-b border-cms-line p-5 sm:flex-row">
          <Bar className="h-11 flex-1" />
          <Bar className="h-11 w-48" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-cms-line px-5 py-5 last:border-0">
            <div className="flex w-1/5 flex-col gap-2">
              <Bar className="h-4 w-4/5" />
              <Bar className="h-3 w-3/5" />
            </div>
            <Bar className="h-4 flex-1" />
            <Bar className="h-7 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CaseLoadingState() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading complaint…</span>
      <Bar className="h-5 w-36" />
      <Bar className="h-32 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Bar className="h-48 w-full rounded-xl" />
          <Bar className="h-32 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-5">
          <Bar className="h-64 w-full rounded-xl" />
          <Bar className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
