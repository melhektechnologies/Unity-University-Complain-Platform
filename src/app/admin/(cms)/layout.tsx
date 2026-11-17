import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';

export const metadata: Metadata = {
  title: 'Student Affairs · Unity Student Support',
};

export default async function AdminCmsLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStudentAffairsContext();
  if (!staff) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col bg-[#17233f] text-white md:flex print:hidden">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-3 px-5 py-6"
          aria-label="Unity University Student Affairs home"
        >
          <Image
            src="/images/unity-seal.jpg"
            alt=""
            width={42}
            height={42}
            className="size-11 rounded-full border border-university-gold/70 bg-white object-contain p-0.5"
            priority
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">Unity University</span>
            <span className="mt-0.5 block text-xs text-white/65">Student Affairs</span>
          </span>
        </Link>
        <div className="mx-5 border-t border-white/10" />
        <nav aria-label="Staff navigation" className="flex flex-col gap-1 px-3 py-5">
          <Link
            href="/admin/dashboard"
            aria-current="page"
            className="flex min-h-11 items-center gap-3 rounded-md border-l-2 border-university-gold bg-white/10 px-3 text-sm font-medium text-white"
          >
            <span className="size-1.5 rounded-full bg-university-gold" aria-hidden="true" />
            Complaints
          </Link>
        </nav>
        <div className="mt-auto px-5 pb-5">
          <p className="mb-3 text-xs leading-relaxed text-white/55">
            A clear, secure space for student concerns.
          </p>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="min-h-11 w-full rounded-md border border-white/15 px-3 text-left text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-gold"
            >
              Sign out
            </button>
          </form>
        </div>
        <div className="h-1 bg-university-gold" aria-hidden="true" />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex min-h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6 lg:px-8 md:hidden print:hidden">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2.5"
            aria-label="Unity University Student Affairs home"
          >
            <Image
              src="/images/unity-seal.jpg"
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full border border-university-gold/70 object-contain p-0.5"
              priority
            />
            <span>
              <span className="block text-sm font-semibold leading-tight">Unity University</span>
              <span className="block text-xs text-muted-foreground">Student Affairs</span>
            </span>
          </Link>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="min-h-11 px-3 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign out
            </button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
