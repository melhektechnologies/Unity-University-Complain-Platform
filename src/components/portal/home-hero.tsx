import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FileText, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HomeHero() {
  return (
    <section
      aria-labelledby="student-support-heading"
      className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14"
    >
      <div className="enter-up space-y-7">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Unity University · Office of Student Affairs
        </p>

        <div className="space-y-4">
          <h1
            id="student-support-heading"
            className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            Student Support
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Share a concern with Student Affairs and follow its progress.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            asChild
            className="group h-12 rounded-xl bg-primary px-6 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/15 transition duration-200 hover:-translate-y-0.5 hover:bg-university-indigo-deep"
          >
            <Link href="/submit">
              <FileText className="mr-2 size-5" aria-hidden="true" />
              Submit a complaint
              <ArrowRight
                className="ml-2 size-5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="group h-12 rounded-xl border-primary/25 bg-card px-6 text-base font-semibold text-primary shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card hover:text-primary"
          >
            <Link href="/track">
              <Search className="mr-2 size-5" aria-hidden="true" />
              Track my complaint
            </Link>
          </Button>
        </div>

        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          No account needed. After you submit, you will receive a tracking number and passcode.
        </p>
      </div>

      <div className="enter-up-delay relative isolate">
        <div className="pointer-events-none absolute -bottom-3 -right-3 -z-10 h-full w-full rounded-[1.75rem] border-2 border-university-gold" aria-hidden="true" />
        <div className="relative h-[320px] overflow-hidden rounded-[1.75rem] border border-primary/10 bg-muted shadow-xl shadow-primary/10 sm:h-[420px] lg:h-[460px]">
          <Image
            src="/images/student-support-campus.png"
            alt="Students on the Unity University campus"
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="hero-image object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-primary via-primary/35 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-university-gold">
              Office of Student Affairs
            </p>
            <p className="mt-2 max-w-sm font-display text-2xl font-bold leading-tight text-primary-foreground sm:text-3xl">
              Your concern, followed through.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
