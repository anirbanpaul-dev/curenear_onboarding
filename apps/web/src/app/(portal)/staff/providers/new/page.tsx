import Link from 'next/link';
import { requireUser } from '@/server/session';
import { StartProviderForm } from '@/components/onboarding/start-form';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function NewStaffProviderPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/staff/providers"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <span aria-hidden="true">←</span> My providers
        </Link>
        <PageHeader
          title="Onboard a provider"
          description="Pick the provider type and capture the legal name, mobile and primary PIN. Duplicate warnings appear before the draft is created; the rest of the details go in the next step."
        />
      </div>
      <StartProviderForm />
    </div>
  );
}
