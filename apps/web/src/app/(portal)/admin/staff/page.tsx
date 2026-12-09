import { requirePermission } from '@/server/session';
import { StaffDirectory } from '@/components/admin/staff-directory';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminStaffPage() {
  const session = await requirePermission('staff.manage');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff"
        description="Create the accounts that onboard providers. Deactivating someone ends their sessions immediately; territory PINs are reference only and never widen what they can see."
      />
      <StaffDirectory currentUserId={session.actor.userId} />
    </div>
  );
}
