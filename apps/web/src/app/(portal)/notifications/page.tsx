import { requireUser } from '@/server/session';
import { NotificationsPanel } from '@/components/portal/notifications-panel';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const session = await requireUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Submissions, review decisions, suspensions and document expiry reminders addressed to you. The bell in the header shows the unread count."
      />
      <NotificationsPanel role={session.user.role} />
    </div>
  );
}
