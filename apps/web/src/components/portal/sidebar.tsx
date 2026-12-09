'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

export function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-card px-3 py-6 md:block">
      <nav aria-label="Sections" className="space-y-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'block rounded-md px-3 py-2 text-sm',
                active
                  ? 'bg-accent font-medium text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground',
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

/**
 * Small-screen navigation. The sidebar is hidden below the `md` breakpoint, so
 * phones and small tablets get the same sections behind one menu button.
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Tapping a link changes the route; close the panel on every change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const current = items.find((item) => isActive(pathname, item.href));

  return (
    <div className="border-b bg-card md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-sections"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2 text-left text-sm font-medium"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="text-muted-foreground">
            ☰
          </span>
          <span className="truncate">{current?.label ?? 'Sections'}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        >
          ▾
        </span>
      </button>
      {open ? (
        <nav
          id="mobile-sections"
          aria-label="Sections"
          className="max-h-[70vh] overflow-y-auto border-t p-2"
        >
          <ul>
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[44px] items-center rounded-md px-3 text-sm',
                      active
                        ? 'bg-accent font-medium text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
