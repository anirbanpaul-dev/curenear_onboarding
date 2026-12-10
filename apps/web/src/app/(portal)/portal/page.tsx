import { notFound } from 'next/navigation';
import { AppError } from '@curenear/shared';
import { requireRole } from '@/server/session';
import { getServices } from '@/server/services';
import { OnboardingWizard } from '@/components/onboarding/wizard';
import { SpecializationOptionsProvider } from '@/components/onboarding/specialization-options';
import { PageHeader } from '@/components/ui/page-header';
import type { OrganizationDetailDto } from '@/lib/types';

export const dynamic = 'force-dynamic';

/**
 * A self-registered provider's onboarding form. It reuses the wizard the staff
 * portal uses; the service allows the owner to read its own organization and
 * to write only while the application is open.
 */
export default async function ProviderPortalPage() {
  const session = await requireRole('PROVIDER');
  const services = getServices();

  const organizations = await services.onboarding.list(session.actor);
  const organization = organizations[0];

  if (!organization) {
    return (
      <div className="space-y-4">
        <PageHeader title="Your application" />
        <p className="rounded-xl border bg-card p-4 text-sm shadow-sm">
          No application is linked to this account. Contact CureNear support so we can check it.
        </p>
      </div>
    );
  }

  let detail;
  try {
    detail = await services.onboarding.get(session.actor, organization.id);
  } catch (error) {
    if (error instanceof AppError && error.code === 'NOT_FOUND') notFound();
    throw error;
  }

  // Dates cross the server/client boundary as ISO strings.
  const serialized = JSON.parse(JSON.stringify(detail)) as OrganizationDetailDto;

  return (
    <SpecializationOptionsProvider>
      <OnboardingWizard
        initial={serialized}
        backHref="/portal"
        backLabel="Back to my application"
      />
    </SpecializationOptionsProvider>
  );
}
