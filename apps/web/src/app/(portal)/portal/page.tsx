import { requireRole } from '@/server/session';

export const dynamic = 'force-dynamic';

/**
 * Home for a self-registered provider. The onboarding form and status panel
 * come in a later step; this page exists so the login redirect has a target.
 */
export default async function ProviderPortalPage() {
  const session = await requireRole('PROVIDER');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Your application</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as {session.user.name} ({session.user.email}).
        </p>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="font-medium">Registration received</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account is ready. The onboarding form that collects your service details, documents
          and declarations will appear on this page.
        </p>
      </div>
    </div>
  );
}
