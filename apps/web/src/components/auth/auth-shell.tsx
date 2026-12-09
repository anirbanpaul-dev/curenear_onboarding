import * as React from 'react';
import { BrandLogo } from '@/components/brand/brand-logo';

/** One card for every signed-out page: sign in, password reset and 403. */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 sm:px-6 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <BrandLogo size={32} />
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
          <div className="mt-6">{children}</div>
        </div>
        {footer ? (
          <div className="mt-5 text-center text-xs text-muted-foreground">{footer}</div>
        ) : null}
      </div>
    </main>
  );
}
