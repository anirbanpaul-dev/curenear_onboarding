import type { NextRequest } from 'next/server';
import { createSpecializationSchema } from '@curenear/shared';
import { handleAuthedRequest } from '@/lib/api/handler';
import { parseBody } from '@/lib/api/http';
import { getServices } from '@/server/services';

export const dynamic = 'force-dynamic';

/** POST /api/v1/admin/master/specializations — add one under a specialty (ADMIN). */
export async function POST(req: NextRequest) {
  return handleAuthedRequest(req, {}, async ({ actor, requestId, ipAddress, userAgent }) => {
    const input = await parseBody(req, createSpecializationSchema);
    const record = await getServices().master.createSpecialization(actor, input, {
      requestId,
      ipAddress,
      userAgent,
    });
    return { data: record, status: 201 };
  });
}
