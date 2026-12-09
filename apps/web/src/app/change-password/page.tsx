import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/server/session';
import { ChangePasswordForm } from '@/components/auth/change-password-form';
import { AuthShell } from '@/components/auth/auth-shell';

export const dynamic = 'force-dynamic';

export default async function ChangePasswordPage() {
  const session = await getCurrentUser();
  if (!session) redirect('/login');

  return (
    <AuthShell
      title={session.mustChangePassword ? 'Choose a new password' : 'Change your password'}
      description={`Signed in as ${session.user.email}. Changing your password signs out your other devices.`}
    >
      <ChangePasswordForm forced={session.mustChangePassword} />
    </AuthShell>
  );
}
