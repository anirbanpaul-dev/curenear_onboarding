import { redirect } from 'next/navigation';
import { getCurrentUser, homePathForRole } from '@/server/session';
import { LoginForm } from '@/components/auth/login-form';
import { BrandLogo } from '@/components/brand/brand-logo';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getCurrentUser();
  if (session) {
    redirect(session.mustChangePassword ? '/change-password' : homePathForRole(session.user.role));
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8">
        <BrandLogo size={36} />
        <h1 className="mt-4 text-2xl font-semibold">Provider onboarding portal</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to continue your provider application, or to manage onboarding as CureNear staff.
        </p>
      </div>
      <LoginForm />
      <p className="mt-6 text-xs text-muted-foreground">
        Staff accounts are created by an administrator. A service provider can{' '}
        <a href="/register" className="underline underline-offset-4">
          register here
        </a>
        .
      </p>
    </main>
  );
}
