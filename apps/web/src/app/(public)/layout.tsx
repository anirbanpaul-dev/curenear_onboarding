import Link from 'next/link';
import { BrandLogo } from '@/components/brand/brand-logo';

/** Public pages: no session, no portal chrome. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="CureNear home">
            <BrandLogo size={32} />
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/login" className="text-muted-foreground hover:underline">
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90"
            >
              Register your service
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto w-full max-w-6xl px-6 py-6 text-xs text-muted-foreground">
          CureNear lists verified healthcare service providers. Every listing is reviewed by our
          team before it is published.
        </div>
      </footer>
    </div>
  );
}
