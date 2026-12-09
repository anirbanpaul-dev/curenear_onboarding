import { requireUser } from '@/server/session';
import { ExportHistory } from '@/components/exports/export-history';
import { PageHeader } from '@/components/ui/page-header';

export const dynamic = 'force-dynamic';

export default async function ExportsPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exports"
        description="CSV files you requested. They are generated in the background, appear here when ready, and expire 24 hours after the request. Download links are short-lived."
      />
      <ExportHistory />
    </div>
  );
}
