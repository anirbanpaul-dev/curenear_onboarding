import type { NextRequest } from 'next/server';
import { specializationListQuerySchema } from '@curenear/shared';
import { handleAuthedRequest } from '@/lib/api/handler';
import { parseQuery } from '@/lib/api/http';
import { getServices } from '@/server/services';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/master/specializations?specialtyId= — the specializations of one
 * specialty, or of every specialty when no id is given. The doctor form uses it
 * to list only the group of the specialty the doctor picked.
 */
export async function GET(req: NextRequest) {
  return handleAuthedRequest(req, {}, async () => {
    const { q, specialtyId, includeInactive } = parseQuery(req, specializationListQuerySchema);
    const rows = await getServices().master.listSpecializations({
      search: q,
      specialtyId,
      includeInactive,
    });
    return { data: rows, headers: { 'cache-control': 'private, max-age=300' } };
  });
}
