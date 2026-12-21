function Bar({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-cms-line/70 ${className}`} />;
}

export function InboxLoadingState() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading complaint inbox…</span>
      <div className="flex flex-col gap-2">
        <Bar className="h-3 w-40" />
        <Bar className="h-7 w-56" />
        <Bar className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-3 rounded-xl border border-cms-line bg-cms-surface p-4">
            <Bar className="h-3 w-20" />
            <Bar className="h-7 w-12" />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border border-cms-line bg-cms-surface">
        <div className="border-b border-cms-line p-4">
          <Bar className="h-10 w-full" />
        </div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-cms-line px-5 py-4 last:border-0">
            <Bar className="h-4 w-1/5" />
            <Bar className="h-4 w-1/6" />
            <Bar className="h-4 flex-1" />
            <Bar className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CaseLoadingState() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading case…</span>
      <Bar className="h-4 w-36" />
      <div className="flex flex-col gap-3">
        <Bar className="h-3 w-32" />
        <Bar className="h-8 w-2/3" />
        <Bar className="h-4 w-1/2" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <Bar className="h-48 w-full rounded-xl" />
          <Bar className="h-32 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-6">
          <Bar className="h-56 w-full rounded-xl" />
          <Bar className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
