import { redirect } from 'next/navigation';
import { getCurrentUser, homePathForRole } from '@/server/session';
import { RegisterForm } from '@/components/public/register-form';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const session = await getCurrentUser();
  if (session) {
    redirect(session.mustChangePassword ? '/change-password' : homePathForRole(session.user.role));
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-2xl font-semibold">Register your service</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Create one account for your service. You can save your details and come back later; our team
        reviews everything before a listing goes live.
      </p>
      <RegisterForm />
      <p className="mt-6 text-xs text-muted-foreground">
        Already registered?{' '}
        <a href="/login" className="underline underline-offset-4">
          Sign in
        </a>
        .
      </p>
    </div>
  );
}
