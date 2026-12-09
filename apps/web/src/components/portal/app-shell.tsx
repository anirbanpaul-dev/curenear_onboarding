'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { Role } from '@curenear/shared';
import { api } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
}

const roleLabel: Record<Role, string> = {
  ADMIN: 'Administrator',
  STAFF: 'Onboarding staff',
  PROVIDER: 'Service provider',
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '');
}

function NavLinks({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-[44px] items-center rounded-lg px-3 text-sm transition-colors',
                active
                  ? 'bg-accent font-medium text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Bell({ unread }: { unread: number }) {
  return (
    <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"
        />
      </svg>
      {unread > 0 ? (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 rounded-full bg-red-600 px-1.5 text-[10px] font-semibold leading-4 text-white"
        >
          {unread > 99 ? '99+' : unread}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Portal chrome: a fixed app bar, the desktop sidebar and the phone menu.
 *
 * The app bar stays on screen at every scroll position, so navigation is
 * always one tap away on a phone or a tablet.
 */
export function AppShell({
  items,
  name,
  email,
  role,
  children,
}: {
  items: NavItem[];
  name: string;
  email: string;
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState<'logout' | 'logout-all' | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  useEffect(() => {
    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The unread count is best-effort: a failed poll must never break the header.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch('/api/v1/notifications/unread');
        if (!response.ok) return;
        const body = await response.json();
        if (!cancelled) setUnread(Number(body?.data?.unread ?? 0));
      } catch {
        // Ignore; the next poll tries again.
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  async function signOut(allDevices: boolean): Promise<void> {
    setBusy(allDevices ? 'logout-all' : 'logout');
    try {
      await api.post(allDevices ? '/api/auth/logout-all' : '/api/auth/logout');
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  const initials = initialsOf(name).toUpperCase();
  const workspaceLabel = role === 'PROVIDER' ? 'Your application' : 'Workspace';

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-1 px-3 sm:gap-2 sm:px-5">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-foreground hover:bg-accent lg:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            Menu
          </button>

          <Link href="/" className="flex min-w-0 items-center gap-2">
            <Image src="/logo.png" alt="" width={24} height={24} priority className="shrink-0" />
            <span className="truncate text-sm font-semibold tracking-tight">
              CureNear <span className="hidden text-muted-foreground sm:inline">Onboarding</span>
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <Link
              href="/notifications"
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
              className="rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Bell unread={unread} />
            </Link>

            <details className="group relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-1 hover:bg-accent sm:px-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials || '?'}
                </span>
                <span className="hidden min-w-0 text-left sm:block">
                  <span className="block max-w-[12rem] truncate text-sm font-medium leading-tight">
                    {name}
                  </span>
                  <span className="block text-[11px] uppercase tracking-wide text-muted-foreground">
                    {roleLabel[role]}
                  </span>
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="hidden h-4 w-4 text-muted-foreground sm:block"
                  fill="currentColor"
                >
                  <path
                    d="M5.5 7.5 10 12l4.5-4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </summary>

              <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border bg-card p-1.5 shadow-lg">
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">{email}</p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                    {roleLabel[role]}
                  </p>
                </div>
                <div className="my-1 h-px bg-border" />
                <Link
                  href="/change-password"
                  className="flex min-h-[40px] items-center rounded-lg px-2.5 text-sm hover:bg-accent"
                >
                  Change password
                </Link>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void signOut(false)}
                  className="flex min-h-[40px] w-full items-center rounded-lg px-2.5 text-left text-sm hover:bg-accent disabled:opacity-50"
                >
                  {busy === 'logout' ? 'Signing out…' : 'Sign out'}
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void signOut(true)}
                  className="flex min-h-[40px] w-full items-center rounded-lg px-2.5 text-left text-sm hover:bg-accent disabled:opacity-50"
                >
                  {busy === 'logout-all' ? 'Signing out…' : 'Sign out of all devices'}
                </button>
              </div>
            </details>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 flex-col border-r bg-card px-3 py-5 lg:flex">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {workspaceLabel}
          </p>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <NavLinks items={items} />
          </div>
          <div className="mt-3 rounded-lg border bg-muted/40 p-3">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 flex w-[86%] max-w-xs flex-col bg-card shadow-xl"
          >
            <div className="flex h-14 items-center justify-between border-b px-3">
              <span className="text-sm font-semibold tracking-tight">{workspaceLabel}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="border-b px-3 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials || '?'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">{roleLabel[role]}</p>
                </div>
              </div>
            </div>

            <nav aria-label="Sections" className="min-h-0 flex-1 overflow-y-auto p-2">
              <NavLinks items={items} onNavigate={() => setMenuOpen(false)} />
            </nav>

            <div className="border-t p-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void signOut(false)}
                className="flex min-h-[44px] w-full items-center rounded-lg px-3 text-left text-sm text-muted-foreground hover:bg-accent disabled:opacity-50"
              >
                {busy === 'logout' ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
