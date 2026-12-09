import { redirect } from 'next/navigation';
import { getCurrentUser, homePathForRole } from '@/server/session';
import { LoginForm } from '@/components/auth/login-form';
import { AuthShell } from '@/components/auth/auth-shell';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getCurrentUser();
  if (session) {
    redirect(session.mustChangePassword ? '/change-password' : homePathForRole(session.user.role));
  }

  return (
    <AuthShell
      title="Provider onboarding portal"
      description="Sign in to continue your provider application, or to manage onboarding as CureNear staff."
      footer={
        <>
          Staff accounts are created by an administrator. A service provider can{' '}
          <a href="/register" className="underline underline-offset-4">
            register here
          </a>
          .
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
