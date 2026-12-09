import type { NextRequest } from 'next/server';
import { pincodeStatusUpdateSchema } from '@curenear/shared';
import { handleAuthedRequest } from '@/lib/api/handler';
import { parseBody } from '@/lib/api/http';
import { getServices } from '@/server/services';

export const dynamic = 'force-dynamic';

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
