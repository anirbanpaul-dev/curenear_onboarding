import type { NextRequest } from 'next/server';
import { pincodeListQuerySchema, pincodeStatusUpdateSchema } from '@curenear/shared';
import { handleAuthedRequest } from '@/lib/api/handler';
import { parseBody, parseQuery } from '@/lib/api/http';
import { getServices } from '@/server/services';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/admin/master/pincodes (ADMIN)
 *
 * Paged directory listing for the admin screen: `page`, `pageSize`, an optional
 * `q` filter and `includeInactive`. The rows are read-only here; only the active
 * flag can change.
 */
export async function GET(req: NextRequest) {
  return handleAuthedRequest(req, {}, async ({ actor }) => {
    const query = parseQuery(req, pincodeListQuerySchema);
    const result = await getServices().master.listPincodes(actor, {
      ...(query.q ? { q: query.q } : {}),
      page: query.page,
      pageSize: query.pageSize,
      includeInactive: query.includeInactive === 'true',
    });
    return { data: result, headers: { 'cache-control': 'no-store' } };
  });
}

/**
 * PATCH /api/v1/admin/master/pincodes (ADMIN)
 *
 * Body: `{ pinCodes: string[], isActive: boolean }`. Deactivating hides the PIN
 * codes from every provider form; providers that already serve them are not
 * touched. The change is written to the audit trail as one row.
 */
export async function PATCH(req: NextRequest) {
  return handleAuthedRequest(req, {}, async ({ actor, requestId, ipAddress, userAgent }) => {
    const input = await parseBody(req, pincodeStatusUpdateSchema);
    const result = await getServices().master.setPincodesActive(actor, input, {
      requestId,
      ipAddress,
      userAgent,
    });
    return { data: result };
  });
}
