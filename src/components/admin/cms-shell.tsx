'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { GlobalSearch } from './global-search';
import { QueueNav } from './queue-nav';
import { UniversitySeal } from './university-seal';

type StaffIdentity = { fullName: string; email: string };

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SA';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function pageContext(pathname: string): { section: string; title: string } {
  if (pathname.startsWith('/admin/complaints/')) return { section: 'Complaint inbox', title: 'Case details' };
  return { section: 'Student Affairs', title: 'Complaint inbox' };
}

function SidebarContent({
  staff,
  pathname,
  onNavigate,
}: {
  staff: StaffIdentity;
  pathname: string;
  onNavigate?: () => void;
}) {
  const displayName = staff.fullName?.trim() || 'Student Dean';

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <UniversitySeal size={40} priority />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-cms-surface">Unity University</p>
          <p className="truncate text-xs text-cms-surface/60">Office of Student Affairs</p>
        </div>
      </div>

      <div className="mx-5 h-px bg-cms-surface/10" aria-hidden="true" />

      <nav aria-label="CMS" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pt-5">
        <div className="flex flex-col gap-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cms-surface/45">
            Complaints
          </p>
          <QueueNav pathname={pathname} onNavigate={onNavigate} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cms-surface/45">
            Public site
          </p>
          <Link
          href="/"
          onClick={onNavigate}
          className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-cms-surface/60 transition-colors hover:bg-cms-surface/5 hover:text-cms-surface"
        >
          <ExternalLink className="size-4 text-cms-surface/50" aria-hidden="true" />
          Student support site
        </Link>
        </div>
      </nav>

      <div className="m-3 rounded-xl border border-cms-surface/10 bg-cms-surface/[0.04] p-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-cms-gold text-xs font-semibold text-cms-deep"
            aria-hidden="true"
          >
            {initialsOf(displayName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-cms-surface">{displayName}</p>
            <p className="truncate text-xs text-cms-surface/55">Student Dean</p>
          </div>
        </div>
        <form action="/api/auth/signout" method="POST" className="mt-3">
          <button
            type="submit"
            className="flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-cms-surface/15 text-sm font-medium text-cms-surface/85 transition-colors hover:border-cms-surface/30 hover:bg-cms-surface/5 hover:text-cms-surface focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function CmsShell({ staff, children }: { staff: StaffIdentity; children: React.ReactNode }) {
  const pathname = usePathname() ?? '/admin/dashboard';
  const [menuOpen, setMenuOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { section, title } = pageContext(pathname);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || menuOpen) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      const search = document.getElementById('inbox-search') ?? document.getElementById('cms-global-search');
      if (!(search instanceof HTMLInputElement) || search.getClientRects().length === 0) return;
      event.preventDefault();
      search.focus();
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-cms-canvas text-cms-ink lg:pl-64">
      <a href="#cms-main" className="skip-link">
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-cms-deep lg:block print:hidden">
        <SidebarContent staff={staff} pathname={pathname} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation"
            tabIndex={-1}
            className="absolute inset-0 bg-cms-ink/50"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-cms-deep shadow-2xl">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-lg text-cms-surface/70 hover:bg-cms-surface/10 hover:text-cms-surface focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
            <SidebarContent staff={staff} pathname={pathname} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <header className="sticky top-0 z-20 border-b border-cms-line bg-cms-surface/90 backdrop-blur supports-[backdrop-filter]:bg-cms-surface/80 print:hidden">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            className="-ml-2 inline-flex size-10 items-center justify-center rounded-lg text-cms-ink hover:bg-cms-subtle lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Link href="/admin/dashboard" className="flex items-center gap-2 lg:hidden" aria-label="Complaint inbox">
            <UniversitySeal size={28} decorative />
          </Link>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex min-w-0 items-center gap-2 text-sm">
              <li className="hidden truncate text-cms-muted sm:block">{section}</li>
              <li className="hidden text-cms-line sm:block" aria-hidden="true">
                /
              </li>
              <li className="truncate font-medium text-cms-ink" aria-current="page">
                {title}
              </li>
            </ol>
          </nav>
          {pathname.startsWith('/admin/complaints/') && <GlobalSearch />}
        </div>
      </header>

      <main id="cms-main" className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        {children}
      </main>
    </div>
  );
}
