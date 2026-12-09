import { requirePermission } from '@/server/session';
import { ReviewQueue } from '@/components/admin/review-queue';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminReviewPage() {
  await requirePermission('provider.review');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review queue"
        description="Submitted providers, oldest first. Ageing follows the SLA thresholds configured below; approving requires every required checklist item to be verified or marked not applicable."
      />
      <ReviewQueue />
    </div>
  );
}
