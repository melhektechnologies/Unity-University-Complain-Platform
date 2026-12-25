import Link from 'next/link';
import { ArrowRight, FileText, Search } from 'lucide-react';

export function HomeCta() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mb-2 flex flex-col gap-7 rounded-[1.75rem] bg-primary p-7 text-primary-foreground shadow-xl shadow-primary/10 sm:p-10 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="max-w-xl space-y-2">
        <h2 id="cta-heading" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Your voice matters.
        </h2>
        <p className="text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
          Share a concern with Student Affairs and follow its progress.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/submit"
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-university-gold px-5 text-base font-semibold text-foreground transition hover:brightness-95"
        >
          <FileText className="mr-2 size-5" aria-hidden="true" />
          Submit a complaint
        </Link>
        <Link
          href="/track"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-primary-foreground/35 px-5 text-base font-semibold text-primary-foreground transition hover:bg-primary-foreground/10"
        >
          <Search className="mr-2 size-5" aria-hidden="true" />
          Track my complaint
          <ArrowRight className="ml-2 size-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
