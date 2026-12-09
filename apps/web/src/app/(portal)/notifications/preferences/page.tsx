import { requireUser } from '@/server/session';
import { NotificationPreferences } from '@/components/portal/notification-preferences';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function NotificationPreferencesPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification preferences"
        description="Choose how each kind of notification reaches you. These settings apply to your account only and take effect for the next event."
      />
      <NotificationPreferences />
    </div>
  );
}
