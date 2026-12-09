import { requirePermission } from '@/server/session';
import { SystemEvents } from '@/components/admin/system-events';
import { WebhookEndpoints } from '@/components/admin/webhook-endpoints';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminSystemEventsPage() {
  await requirePermission('system.manage');

  return (
    <div className="space-y-6">
      <PageHeader
        title="System events"
        description="The outbox, newest first. Events that exhaust their retry budget are dead-lettered here; fixing the cause and pressing Retry puts them back in the queue."
      />
      <SystemEvents />
      <WebhookEndpoints />
    </div>
  );
}
