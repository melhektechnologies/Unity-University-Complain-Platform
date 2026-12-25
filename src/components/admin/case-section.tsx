import { cn } from '@/lib/utils';

export function CaseSection({
  title,
  description,
  aside,
  children,
  className,
  bodyClassName,
  id,
}: {
  title: string;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'overflow-hidden rounded-xl border border-cms-line bg-cms-surface shadow-[0_1px_2px_rgba(23,35,63,0.04)]',
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-cms-line px-5 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={headingId} className="text-base font-semibold text-cms-ink">
            {title}
          </h2>
          {description && <p className="text-sm leading-relaxed text-cms-muted">{description}</p>}
        </div>
        {aside}
      </header>
      <div className={cn('px-5 py-4', bodyClassName)}>{children}</div>
    </section>
  );
}
