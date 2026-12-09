import { describe, expect, it } from 'vitest';
import type { Actor } from '@curenear/shared';
import { createReviewService } from './review-service';

type ReviewServiceDeps = Parameters<typeof createReviewService>[0];

const admin: Actor = { userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', role: 'ADMIN' };
const ORG = '11111111-1111-4111-8111-111111111111';
const NOW = new Date('2026-12-09T09:00:00.000Z');

const organization = {
  id: ORG,
  code: 'CN-DOC-000001',
  providerType: 'doctor',
  status: 'SUBMITTED',
  legalName: 'Dr. Rina Sen',
  tradeName: null,
  registrationNumber: null,
  email: 'rina@example.test',
  mobile: '9830000000',
  website: null,
  primaryPinCode: '700091',
  submittedAt: NOW,
  approvedAt: null,
  version: 2,
  createdByUserId: null,
};

function doctorProfile(extra: Record<string, unknown>) {
  return {
    id: '22222222-2222-4222-8222-222222222222',
    organizationId: ORG,
    fullName: 'Dr. Rina Sen',
    mobile: null,
    email: null,
    registrationNo: 'WBMC-55123',
    councilId: null,
    councilName: 'West Bengal Medical Council',
    systemOfMedicine: 'allopathy',
    specialtyId: null,
    specialtyName: 'cardiology',
    qualifications: [],
    photoDocumentId: null,
    status: 'doctor_confirmed',
    createdByOrgId: null,
    doctorConfirmedAt: NOW,
    createdAt: NOW,
    updatedAt: NOW,
    ...extra,
  };
}

/** Only the calls `detail` makes; anything else stays unimplemented on purpose. */
function reviewService(profile: Record<string, unknown> | null) {
  const repositories = {
    onboarding: {
      findOrganizationById: async () => organization,
      listLocations: async () => [],
      listContacts: async () => [],
      listLicences: async () => [],
      listInsurance: async () => [],
      listServicePins: async () => [],
      findDoctorProfileByOrganizationId: async () => profile,
      listClinicDoctorLinks: async () => [],
    },
    documents: { listByOwner: async () => [] },
    staff: { findById: async () => null },
    reviews: {
      assignment: async () => null,
      verifications: async () => [],
      seed: async () => undefined,
      comments: async () => [],
      lastSuspension: async () => null,
    },
  };

  return createReviewService({
    repositories,
    unitOfWork: { transaction: async (work: (repos: unknown) => unknown) => work(repositories) },
    now: () => NOW,
    newId: () => '00000000-0000-4000-9000-000000000001',
    onboarding: { transitionStatus: async () => undefined },
    email: { send: async () => undefined },
  } as unknown as ReviewServiceDeps);
}

function specializationsLine(fields: Array<{ label: string; value: string }>) {
  return fields.find((field) => field.label === 'Specializations')?.value;
}

describe('review detail — doctor qualifications', () => {
  it('opens when the profile has no specialization list', async () => {
    // A profile saved before the list existed has no such value at all.
    const detail = await reviewService(doctorProfile({})).detail(admin, ORG);

    const section = detail.sections.find((entry) => entry.key === 'doctor_qualifications');
    expect(section).toBeDefined();
    expect(specializationsLine(section?.fields ?? [])).toBe('—');
    expect(section?.fields.find((field) => field.label === 'Specialty')?.value).toBe('cardiology');
  });

  it('opens when the saved value is not a list', async () => {
    const detail = await reviewService(doctorProfile({ specialization: 'cardiology' })).detail(
      admin,
      ORG,
    );

    const section = detail.sections.find((entry) => entry.key === 'doctor_qualifications');
    expect(specializationsLine(section?.fields ?? [])).toBe('—');
  });

  it('lists the saved specializations', async () => {
    const detail = await reviewService(
      doctorProfile({ specialization: ['interventional cardiology', 'echocardiography'] }),
    ).detail(admin, ORG);

    const section = detail.sections.find((entry) => entry.key === 'doctor_qualifications');
    expect(specializationsLine(section?.fields ?? [])).toBe(
      'interventional cardiology, echocardiography',
    );
  });
});
