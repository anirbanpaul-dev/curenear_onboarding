import { describe, expect, it } from 'vitest';
import type {
  OrganizationCreateInput,
  ProviderOrganizationRecord,
  RegisterProviderInput,
  Repositories,
} from '@curenear/shared';
import { createInMemoryRepositories } from '@/test/in-memory';
import { createInMemoryRateLimiter } from '@/server/auth/rate-limiter';
import { createRegistrationService, REGISTER_RATE_LIMIT } from './registration-service';

const ctx = { requestId: 'req-register', ipAddress: '203.0.113.5', userAgent: 'vitest' };

const input: RegisterProviderInput = {
  provider_type: 'clinic',
  legal_name: 'Sunrise Polyclinic',
  contact_name: 'Asha Roy',
  email: 'asha@sunrise.test',
  mobile: '9876543210',
  password: 'Sunrise!Clinic-2026',
};

function setup() {
  const { repositories, store } = createInMemoryRepositories();
  const created: OrganizationCreateInput[] = [];

  const onboarding = {
    async createOrganization(orgInput: OrganizationCreateInput) {
      created.push(orgInput);
      return {
        id: orgInput.id,
        code: 'CN-CL-000001',
        providerType: orgInput.providerType,
        status: 'DRAFT',
        legalName: orgInput.legalName,
        tradeName: null,
        constitutionType: null,
        registrationNumber: null,
        establishedOn: null,
        website: null,
        email: orgInput.email,
        mobile: orgInput.mobile,
        primaryPinCode: null,
        primaryDistrictId: null,
        primaryStateId: null,
        typeData: orgInput.typeData,
        typeDataSchemaVersion: 1,
        profileData: {},
        publicationConsents: {},
        createdByUserId: orgInput.createdByUserId,
        submittedAt: null,
        approvedAt: null,
        approvedByUserId: null,
        version: 1,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ProviderOrganizationRecord;
    },
  } as unknown as Repositories['onboarding'];

  const fullRepositories: Repositories = { ...repositories, onboarding };
  let counter = 0;
  const service = createRegistrationService({
    repositories: fullRepositories,
    unitOfWork: { transaction: (work) => work(fullRepositories) },
    rateLimiter: createInMemoryRateLimiter(),
    now: () => new Date('2026-12-09T10:00:00.000Z'),
    newId: () => {
      counter += 1;
      return `00000000-0000-4000-9000-${String(counter).padStart(12, '0')}`;
    },
  });

  return { service, store, created };
}

describe('provider self-registration', () => {
  it('creates the login and a draft organization owned by it', async () => {
    const { service, store, created } = setup();

    const result = await service.registerProvider(input, ctx);

    expect(result.user.role).toBe('PROVIDER');
    expect(store.users).toHaveLength(1);
    expect(store.users[0]?.passwordHash).not.toBe(input.password);
    expect(created[0]).toMatchObject({
      providerType: 'clinic',
      legalName: 'Sunrise Polyclinic',
      ownerUserId: result.user.id,
      createdByUserId: result.user.id,
    });
    expect(store.audits.at(-1)).toMatchObject({
      action: 'provider.self_registered',
      entityType: 'provider_organization',
      actorRole: 'PROVIDER',
    });
  });

  it('refuses an email that already has an account', async () => {
    const { service } = setup();
    await service.registerProvider(input, ctx);

    await expect(service.registerProvider(input, ctx)).rejects.toThrow(/already exists/);
  });

  it('refuses a burst of registrations from one address', async () => {
    const { service, store } = setup();

    for (let index = 0; index < REGISTER_RATE_LIMIT.limit; index += 1) {
      await service.registerProvider({ ...input, email: `burst${index}@curenear.test` }, ctx);
    }
    expect(store.users).toHaveLength(REGISTER_RATE_LIMIT.limit);

    await expect(
      service.registerProvider({ ...input, email: 'burst-over@curenear.test' }, ctx),
    ).rejects.toThrow(/Too many registration attempts/);
    // The refused call must not create a sixth account.
    expect(store.users).toHaveLength(REGISTER_RATE_LIMIT.limit);
  });

  it('refuses a password that breaks the policy', async () => {
    const { service, store } = setup();

    await expect(service.registerProvider({ ...input, password: 'short' }, ctx)).rejects.toThrow(
      /stronger password/,
    );
    expect(store.users).toHaveLength(0);
  });
});
