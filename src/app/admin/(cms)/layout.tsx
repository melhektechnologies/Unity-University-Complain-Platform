import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Inbox, LogOut } from 'lucide-react';
import { getStudentAffairsContext } from '@/features/staff/auth/actions';

export const metadata: Metadata = {
  title: 'Staff workspace · Unity Student Support',
};

export default async function AdminCmsLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStudentAffairsContext();
  if (!staff) redirect('/admin/login');

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col bg-primary text-primary-foreground lg:flex print:hidden">
        <Link href="/admin/dashboard" className="flex items-center gap-3 border-b border-primary-foreground/15 px-6 py-6" aria-label="Unity University Student Affairs home">
          <Image src="/images/unity-seal.jpg" alt="" width={44} height={44} className="size-11 rounded-full border border-primary-foreground/30 bg-card object-contain" priority />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight">Unity University</span>
            <span className="mt-0.5 block text-xs text-primary-foreground/65">Student Affairs</span>
          </span>
        </Link>
        <div className="px-4 pt-7">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground/55">Workspace</p>
          <nav aria-label="Staff navigation" className="mt-3">
            <Link href="/admin/dashboard" aria-current="page" className="flex min-h-11 items-center gap-3 rounded-md border border-primary-foreground/10 bg-primary-foreground/10 px-3 text-sm font-medium text-primary-foreground shadow-sm">
              <Inbox className="size-4" aria-hidden="true" />Complaint inbox
            </Link>
          </nav>
        </div>
        <div className="mt-auto border-t border-primary-foreground/15 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-md bg-primary-foreground/5 px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10 text-sm font-semibold">SA</span>
            <span className="min-w-0"><span className="block truncate text-sm font-medium">Student Affairs</span><span className="mt-0.5 block text-xs text-primary-foreground/60">Staff workspace</span></span>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className="flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-primary-foreground/75 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <LogOut className="size-4" aria-hidden="true" />Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur print:hidden">
          <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-3 rounded-sm lg:hidden" aria-label="Unity University Student Affairs home">
              <Image src="/images/unity-seal.jpg" alt="" width={38} height={38} className="size-9 rounded-full border border-border object-contain" priority />
              <span className="min-w-0"><span className="block truncate text-sm font-semibold tracking-tight text-primary">Unity University</span><span className="block text-xs text-muted-foreground">Student Affairs</span></span>
            </Link>
            <div className="hidden min-w-0 items-center gap-2 text-sm text-muted-foreground lg:flex"><span className="font-medium text-foreground">Student Affairs</span><span aria-hidden="true">/</span><span>Complaint inbox</span></div>
            <nav aria-label="Staff navigation" className="flex shrink-0 items-center gap-2 lg:ml-auto">
              <Link href="/admin/dashboard" className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-primary hover:bg-muted lg:hidden"><Inbox className="size-4" aria-hidden="true" />Inbox</Link>
              <form action="/api/auth/signout" method="POST" className="lg:hidden">
                <button type="submit" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"><LogOut className="size-4" aria-hidden="true" /><span className="hidden min-[380px]:inline">Sign out</span></button>
              </form>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
