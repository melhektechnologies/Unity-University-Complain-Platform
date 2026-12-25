'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  if (pathname.startsWith('/admin/complaints/')) return { section: 'Complaint inbox', title: 'Complaint details' };
  return { section: 'Student Affairs', title: 'Complaint inbox' };
}

function SidebarContent({
  staff,
  pathname,
  onNavigate,
  onClose,
  closeButtonRef,
}: {
  staff: StaffIdentity;
  pathname: string;
  onNavigate?: () => void;
  onClose?: () => void;
  closeButtonRef?: React.RefObject<HTMLButtonElement>;
}) {
  const displayName = staff.fullName?.trim() || 'Student Dean';

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <UniversitySeal size={40} priority />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight text-cms-surface">Unity University</p>
          <p className="truncate text-sm text-cms-surface/75">Office of Student Affairs</p>
        </div>
        {onClose && (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="-mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-cms-surface/80 transition-colors hover:bg-cms-surface/10 hover:text-cms-surface focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mx-5 h-px bg-cms-surface/10" aria-hidden="true" />

      <nav aria-label="CMS" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pt-5">
        <div className="flex flex-col gap-1">
          <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cms-surface/70">
            Complaints
          </p>
          <QueueNav pathname={pathname} onNavigate={onNavigate} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cms-surface/70">
            Public site
          </p>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-cms-surface/80 transition-colors hover:bg-cms-surface/5 hover:text-cms-surface focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
          >
            <ExternalLink className="size-4 text-cms-surface/75" aria-hidden="true" />
            Student Support site
          </Link>
        </div>
      </nav>

      <div className="m-3 rounded-xl border border-cms-surface/15 bg-cms-surface/[0.06] p-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-cms-gold text-xs font-semibold text-cms-deep"
            aria-hidden="true"
          >
            {initialsOf(displayName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-cms-surface">{displayName}</p>
            <p className="truncate text-sm text-cms-surface/75">Student Affairs officer</p>
          </div>
        </div>
        <form action="/api/auth/signout" method="POST" className="mt-3">
          <button
            type="submit"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-cms-surface/20 text-sm font-medium text-cms-surface transition-colors hover:border-cms-surface/35 hover:bg-cms-surface/5 focus-visible:ring-cms-gold focus-visible:ring-offset-cms-deep"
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { section, title } = pageContext(pathname);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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
    const trigger = triggerRef.current;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      trigger?.focus();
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
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            tabIndex={-1}
            className="absolute inset-0 bg-cms-ink/60"
            onClick={closeMenu}
          />
          <div
            ref={dialogRef}
            id="cms-mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 flex w-80 max-w-[88vw] flex-col bg-cms-deep shadow-2xl"
          >
            <SidebarContent
              staff={staff}
              pathname={pathname}
              onNavigate={closeMenu}
              onClose={closeMenu}
              closeButtonRef={closeButtonRef}
            />
          </div>
        </div>
      )}

      <header className="sticky top-0 z-20 border-b border-cms-line bg-cms-surface/90 backdrop-blur supports-[backdrop-filter]:bg-cms-surface/80 print:hidden">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="cms-mobile-nav"
            className="-ml-1 inline-flex size-11 items-center justify-center rounded-lg text-cms-ink hover:bg-cms-subtle lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Link href="/admin/dashboard" className="flex items-center gap-2 lg:hidden" aria-label="Complaint inbox">
            <UniversitySeal size={30} decorative />
          </Link>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex min-w-0 items-center gap-2 text-[15px]">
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
