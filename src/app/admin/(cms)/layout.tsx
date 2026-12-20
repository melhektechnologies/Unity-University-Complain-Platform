import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';

export const metadata: Metadata = {
  title: 'Staff workspace · Unity Student Support',
};

export default async function AdminCmsLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStudentAffairsContext();
  if (!staff) redirect('/admin/login');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-3 rounded-sm" aria-label="Unity University Student Affairs home">
            <Image src="/images/unity-seal.jpg" alt="" width={42} height={42} className="size-10 rounded-full border border-border object-contain" priority />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-tight text-primary">Unity University</span>
              <span className="block text-xs text-muted-foreground">Student Affairs · Staff workspace</span>
            </span>
          </Link>
          <nav aria-label="Staff navigation" className="flex items-center gap-3 sm:gap-6">
            <Link href="/admin/dashboard" className="rounded-sm px-2 py-2 text-sm font-medium text-primary hover:bg-muted">Complaints</Link>
            <form action="/api/auth/signout" method="POST">
              <button type="submit" className="rounded-sm border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-10">{children}</main>
    </div>
  );
}
