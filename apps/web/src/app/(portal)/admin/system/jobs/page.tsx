import { requirePermission } from '@/server/session';
import { JobHistory } from '@/components/admin/job-history';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminJobHistoryPage() {
  await requirePermission('system.manage');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job history"
        description="Every scheduled run of the expiry scan, stale draft reminders, outbox cleanup, session cleanup, webhook delivery and the PIN-stats consistency check."
      />
      <JobHistory />
    </div>
  );
}
