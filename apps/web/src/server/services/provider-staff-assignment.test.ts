import { describe, expect, it } from 'vitest';
import type {
  Actor,
  ProviderOrganizationRecord,
  Repositories,
  StaffMemberRecord,
} from '@curenear/shared';
import { createProviderOnboardingService } from './provider-onboarding-service';

const admin: Actor = { userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', role: 'ADMIN' };
const staff: Actor = { userId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', role: 'STAFF' };
const provider: Actor = { userId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', role: 'PROVIDER' };
const ctx = { requestId: 'req-assign', ipAddress: '203.0.113.5', userAgent: 'vitest' };
const NOW = new Date('2026-12-09T10:00:00.000Z');

function organization(
  overrides: Partial<ProviderOrganizationRecord> = {},
): ProviderOrganizationRecord {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    code: 'CN-CL-000001',
    providerType: 'clinic',
    status: 'DRAFT',
    legalName: 'Sunrise Clinic',
    tradeName: null,
    constitutionType: 'individual',
    registrationNumber: null,
    establishedOn: null,
    website: null,
    email: 'clinic@sunrise.test',
    mobile: '9876543210',
    primaryPinCode: null,
    primaryDistrictId: null,
    primaryStateId: null,
    typeData: {},
    typeDataSchemaVersion: 1,
    profileData: {},
    publicationConsents: {},
    createdByUserId: provider.userId,
    ownerUserId: provider.userId,
    assignedStaffUserId: null,
    submittedAt: null,
    approvedAt: null,
    approvedByUserId: null,
    version: 1,
    deletedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function staffMember(id: string): StaffMemberRecord {
  return {
    id,
    email: 'staff@curenear.test',
    name: 'Onboarding Staff',
    mobile: null,
    employeeCode: 'EMP1',
    role: 'STAFF',
    status: 'ACTIVE',
    isActive: true,
    pinCodes: [],
    createdByUserId: admin.userId,
    createdAt: NOW,
    deletedAt: null,
  } as unknown as StaffMemberRecord;
}

function setup(initial: ProviderOrganizationRecord) {
  let row = initial;
  const audits: Array<{ action: string; changedFieldKeys: string[] }> = [];
  const noopList = async () => [];

  const repositories = {
    onboarding: {
      async findOrganizationById() {
        return row;
      },
      async assignStaff(input: { id: string; staffUserId: string | null }) {
        row = { ...row, assignedStaffUserId: input.staffUserId };
        return row;
      },
      async listOrganizations() {
        return [row];
      },
      listLocations: noopList,
      listContacts: noopList,
      listLicences: noopList,
      listInsurance: noopList,
      listServicePins: noopList,
      listDocuments: noopList,
      listStatusHistory: noopList,
      findDoctorProfileByOrganizationId: async () => null,
      listDoctorPractices: noopList,
      listClinicDoctorLinks: noopList,
    },
    reviews: {
      async comments() {
        return [];
      },
    },
    staff: {
      async findById(id: string) {
        return id === staff.userId ? staffMember(id) : null;
      },
    },
    audits: {
      async append(entry: { action: string; changedFieldKeys: string[] }) {
        audits.push(entry);
      },
    },
  } as unknown as Repositories;

  let counter = 0;
  const service = createProviderOnboardingService({
    repositories,
    unitOfWork: { transaction: (work) => work(repositories) },
    now: () => NOW,
    newId: () => {
      counter += 1;
      return `00000000-0000-4000-9000-${String(counter).padStart(12, '0')}`;
    },
  });

  return { service, audits, current: () => row };
}

describe('provider staff assignment', () => {
  it('lets an administrator hand the provider to a staff member', async () => {
    const { service, audits, current } = setup(organization());

    const updated = await service.assignStaff(
      admin,
      '11111111-1111-4111-8111-111111111111',
      staff.userId,
      ctx,
    );

    expect(updated.assignedStaffUserId).toBe(staff.userId);
    expect(current().assignedStaffUserId).toBe(staff.userId);
    expect(audits.at(-1)).toMatchObject({
      action: 'provider.staff_assigned',
      changedFieldKeys: ['assigned_staff_user_id'],
    });
  });

  it('refuses the assignment for a non-administrator', async () => {
    const { service } = setup(organization());
    await expect(
      service.assignStaff(staff, '11111111-1111-4111-8111-111111111111', staff.userId, ctx),
    ).rejects.toThrow(/Only administrators/);
  });

  it('refuses a user who is not a staff member', async () => {
    const { service } = setup(organization());
    await expect(
      service.assignStaff(
        admin,
        '11111111-1111-4111-8111-111111111111',
        '99999999-9999-4999-8999-999999999999',
        ctx,
      ),
    ).rejects.toThrow(/Choose an active staff member/);
  });

  it('lets admin clear the assignment', async () => {
    const { service } = setup(organization({ assignedStaffUserId: staff.userId }));
    const updated = await service.assignStaff(
      admin,
      '11111111-1111-4111-8111-111111111111',
      null,
      ctx,
    );
    expect(updated.assignedStaffUserId).toBeNull();
  });
});

describe('provider read scope after submission', () => {
  it('keeps letting the provider read its submitted application', async () => {
    const { service } = setup(organization({ status: 'SUBMITTED', submittedAt: NOW }));
    const detail = await service.get(provider, '11111111-1111-4111-8111-111111111111');
    expect(detail.organization.status).toBe('SUBMITTED');
  });

  it('still hides a submitted application from staff', async () => {
    const { service } = setup(
      organization({
        status: 'SUBMITTED',
        submittedAt: NOW,
        assignedStaffUserId: staff.userId,
      }),
    );
    await expect(service.get(staff, '11111111-1111-4111-8111-111111111111')).rejects.toThrow(
      /Provider not found/,
    );
  });

  it('keeps a submitted application out of the staff list', async () => {
    const { service } = setup(
      organization({
        status: 'SUBMITTED',
        submittedAt: NOW,
        assignedStaffUserId: staff.userId,
      }),
    );
    await expect(service.list(staff)).resolves.toEqual([]);
  });

  it('lists the draft a staff member is assigned to', async () => {
    const { service } = setup(organization({ assignedStaffUserId: staff.userId }));
    const rows = await service.list(staff);
    expect(rows.map((row) => row.code)).toEqual(['CN-CL-000001']);
  });

  it('lets assigned staff open their draft and keeps it hidden from other staff', async () => {
    const assigned = setup(organization({ assignedStaffUserId: staff.userId }));
    await expect(
      assigned.service.get(staff, '11111111-1111-4111-8111-111111111111'),
    ).resolves.toBeTruthy();

    const unassigned = setup(organization());
    await expect(
      unassigned.service.get(staff, '11111111-1111-4111-8111-111111111111'),
    ).rejects.toThrow(/Provider not found/);
  });
});
