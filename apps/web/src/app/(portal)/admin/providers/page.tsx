import { requirePermission } from '@/server/session';
import { ProviderDirectory } from '@/components/admin/provider-directory';
import { ExportButton } from '@/components/exports/export-button';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function AdminProvidersPage() {
  await requirePermission('provider.read.all');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provider directory"
        description="Every provider across all staff members. Filters live in the URL, so a view can be shared or saved. Exports run in the background and match the current filters."
        actions={<ExportButton type="providers" label="Export filtered providers" />}
      />
      <ProviderDirectory />
    </div>
  );
}
