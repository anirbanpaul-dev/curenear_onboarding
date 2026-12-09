import Link from 'next/link';
import { BrandLogo } from '@/components/brand/brand-logo';

/** Public pages: no session, no portal chrome. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
          <Link href="/" aria-label="CureNear home" className="shrink-0">
            <BrandLogo size={32} />
          </Link>
          <nav className="flex items-center gap-2 text-sm sm:gap-4">
            <Link href="/login" className="whitespace-nowrap text-muted-foreground hover:underline">
              Sign in
            </Link>
            <Link
              href="/register"
              className="whitespace-nowrap rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 sm:px-4 sm:text-sm"
            >
              Register your service
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">
          CureNear lists verified healthcare service providers. Every listing is reviewed by our
          team before it is published.
        </div>
      </footer>
    </div>
  );
}
