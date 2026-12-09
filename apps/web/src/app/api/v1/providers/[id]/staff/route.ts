import type { NextRequest } from 'next/server';
import { assignProviderStaffSchema, providerIdParamsSchema } from '@curenear/shared';
import { handleAuthedRequest } from '@/lib/api/handler';
import { parseBody } from '@/lib/api/http';
import { getServices } from '@/server/services';

export const dynamic = 'force-dynamic';

/**
 * PATCH /api/v1/providers/:id/staff (ADMIN)
 *
 * Body: `{ staffUserId: string | null }`. One staff member can hold many
 * providers; `null` clears the assignment. The change is written to the audit
 * trail as `provider.staff_assigned`.
 */
export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleAuthedRequest(
    req,
    { id },
    async ({ actor, params, requestId, ipAddress, userAgent }) => {
      providerIdParamsSchema.parse(params);
      const input = await parseBody(req, assignProviderStaffSchema);
      return {
        data: await getServices().onboarding.assignStaff(actor, params.id, input.staffUserId, {
          requestId,
          ipAddress,
          userAgent,
        }),
      };
    },
  );
}
