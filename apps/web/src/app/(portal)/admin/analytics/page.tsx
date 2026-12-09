import { requirePermission } from '@/server/session';
import { AnalyticsDashboard } from '@/components/admin/analytics-dashboard';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  await requirePermission('provider.read.all');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Providers per PIN by primary location, the onboarding funnel, staff performance and coverage gaps. PIN figures come from the maintained stats table; state, district, owner and date filters are computed live from the same definition."
      />
      <AnalyticsDashboard />
    </div>
  );
}
