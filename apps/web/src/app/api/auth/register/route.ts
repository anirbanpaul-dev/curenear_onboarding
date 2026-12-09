import type { NextRequest } from 'next/server';
import { getServerEnv, homePathFor, registerProviderSchema } from '@curenear/shared';
import { handlePublicRequest } from '@/lib/api/handler';
import { parseBody } from '@/lib/api/http';
import { getServices } from '@/server/services';
import { SESSION_TTL_MS } from '@/server/services/auth-service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/register — a provider creates its own account.
 *
 * The login and a draft organization are created together, then the normal
 * sign-in runs so the browser leaves with a session cookie.
 */
export async function POST(req: NextRequest) {
  return handlePublicRequest(req, {}, async ({ requestId, ipAddress, userAgent }) => {
    const input = await parseBody(req, registerProviderSchema);
    const services = getServices();

    const { user } = await services.registration.registerProvider(input, {
      requestId,
      ipAddress,
      userAgent,
    });

    const result = await services.auth.login(input.email, input.password, {
      requestId,
      ipAddress,
      userAgent,
    });
    const env = getServerEnv();

    return {
      data: {
        user,
        expiresAt: result.expiresAt.toISOString(),
        redirectTo: homePathFor(result.user),
      },
      cookies: [
        {
          name: env.SESSION_COOKIE_NAME,
          value: result.token,
          maxAgeSeconds: Math.floor(SESSION_TTL_MS / 1000),
          httpOnly: true,
          sameSite: 'lax',
          secure: true,
        },
      ],
    };
  });
}
