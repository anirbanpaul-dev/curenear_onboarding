import Link from 'next/link';
import { getCurrentUser, homePathForRole } from '@/server/session';
import { AuthShell } from '@/components/auth/auth-shell';

export const dynamic = 'force-dynamic';

export default async function ForbiddenPage() {
  const session = await getCurrentUser();
  const home = session ? homePathForRole(session.user.role) : '/login';

  return (
    <AuthShell
      title="You do not have access to this page"
      description={
        session
          ? `Signed in as ${session.user.email}. Ask an administrator if you need this area.`
          : 'Sign in with an account that has access.'
      }
    >
      <div className="flex flex-wrap gap-4 text-sm">
        <Link href={home} className="font-medium text-primary underline underline-offset-4">
          Go to your dashboard
        </Link>
        <Link href="/login" className="text-muted-foreground underline underline-offset-4">
          Sign in as someone else
        </Link>
      </div>
    </AuthShell>
  );
}
