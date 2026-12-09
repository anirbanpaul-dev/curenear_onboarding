import { hashPassword } from '@curenear/db';
import {
  AppError,
  checkPassword,
  typeDataDefaultsFor,
  type ProviderOrganizationRecord,
  type RegisterProviderInput,
  type UserRecord,
} from '@curenear/shared';
import type { RateLimiter } from '@/server/auth/rate-limiter';
import type { RequestContext, ServiceDeps } from './service-deps';

/**
 * Self-registration is rare, so the window is generous but the count is low.
 * The limiter is the same instance the sign-in route uses.
 */
export const REGISTER_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

/**
 * Public self-registration. One call creates the provider's login and a draft
 * organization owned by that login, so the provider can start onboarding at
 * once. Staff-created providers are unchanged: they have no owner user.
 */

export interface RegisteredProvider {
  user: UserRecord;
  organization: ProviderOrganizationRecord;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'P2002'
  );
}

export function createRegistrationService(
  deps: Pick<ServiceDeps, 'repositories' | 'unitOfWork' | 'now' | 'newId'> & {
    rateLimiter: RateLimiter;
  },
) {
  const { repositories, unitOfWork, now, newId, rateLimiter } = deps;

  return {
    async registerProvider(
      input: RegisterProviderInput,
      ctx: RequestContext,
    ): Promise<RegisteredProvider> {
      const at = now();

      // Same limiter as sign-in: an anonymous caller cannot create accounts in a loop.
      const limit = await rateLimiter.consume(`register:${ctx.ipAddress ?? 'unknown'}`, {
        ...REGISTER_RATE_LIMIT,
        now: at,
      });
      if (!limit.allowed) {
        throw new AppError(
          'RATE_LIMITED',
          'Too many registration attempts from this network. Try again later.',
        );
      }

      const email = input.email.toLowerCase();

      const passwordCheck = checkPassword(input.password, email);
      if (!passwordCheck.valid) {
        throw new AppError('VALIDATION_ERROR', 'Choose a stronger password', {
          issues: passwordCheck.errors.map((message) => ({ path: 'password', message })),
        });
      }

      const existing = await repositories.users.findByEmail(email);
      if (existing) {
        throw new AppError('CONFLICT', 'An account with this email already exists');
      }

      const passwordHash = await hashPassword(input.password);

      try {
        return await unitOfWork.transaction(async (repos) => {
          const user = await repos.users.create({
            id: newId(),
            email,
            name: input.contact_name,
            mobile: input.mobile,
            passwordHash,
            role: 'PROVIDER',
            mustChangePassword: false,
          });

          const organization = await repos.onboarding.createOrganization({
            id: newId(),
            providerType: input.provider_type,
            legalName: input.legal_name,
            tradeName: null,
            registrationNumber: null,
            website: null,
            email,
            mobile: input.mobile,
            primaryPinCode: null,
            typeData: typeDataDefaultsFor(input.provider_type),
            createdByUserId: user.id,
            ownerUserId: user.id,
          });

          await repos.audits.append({
            id: newId(),
            actorUserId: user.id,
            actorRole: 'PROVIDER',
            action: 'provider.self_registered',
            entityType: 'provider_organization',
            entityId: organization.id,
            requestId: ctx.requestId,
            changedFieldKeys: ['provider_type', 'legal_name', 'email', 'mobile'],
            fromStatus: null,
            toStatus: null,
            reason: 'Provider registered its own account',
            ipAddress: ctx.ipAddress,
            userAgent: ctx.userAgent,
            createdAt: now(),
          });

          return { user, organization };
        });
      } catch (error) {
        // Two people can submit the same email at once; the unique index wins.
        if (isUniqueViolation(error)) {
          throw new AppError('CONFLICT', 'An account with this email already exists');
        }
        throw error;
      }
    },
  };
}
