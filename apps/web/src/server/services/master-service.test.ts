import { describe, expect, it } from 'vitest';
import type { Actor } from '@curenear/shared';
import { createInMemoryRepositories, type InMemoryStore } from '@/test/in-memory';
import { createMasterService } from './master-service';

const admin: Actor = { userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', role: 'ADMIN' };
const staff: Actor = { userId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', role: 'STAFF' };
const NOW = new Date('2026-02-01T09:00:00.000Z');
const ctx = { requestId: 'req-master', ipAddress: '203.0.113.5', userAgent: 'vitest' };

function pin(pinCode: string, officeName: string, isActive: boolean) {
  return {
    pinCode,
    officeName,
    districtId: null,
    districtName: null,
    stateId: null,
    stateName: null,
    latitude: null,
    longitude: null,
    isActive,
  };
}

function setup(): { service: ReturnType<typeof createMasterService>; store: InMemoryStore } {
  const { repositories, store } = createInMemoryRepositories();
  store.master.pincodes.push(
    pin('700016', 'Ballygunge', true),
    pin('700017', 'Park Circus', false),
  );
  let counter = 0;
  const service = createMasterService({
    repositories,
    unitOfWork: { transaction: (work) => work(repositories) },
    now: () => NOW,
    newId: () => {
      counter += 1;
      return `00000000-0000-4000-9000-${String(counter).padStart(12, '0')}`;
    },
  });
  return { service, store };
}

describe('master service — PIN code directory', () => {
  it('hides inactive PIN codes from the provider search', async () => {
    const { service } = setup();
    const rows = await service.searchPincodes(staff, '7000');
    expect(rows.map((row) => row.pinCode)).toEqual(['700016']);
  });

  it('lets an administrator list inactive PIN codes', async () => {
    const { service } = setup();
    const rows = await service.searchPincodes(admin, '7000', true);
    expect(rows.map((row) => row.pinCode)).toEqual(['700016', '700017']);
  });

  it('refuses the inactive listing for a staff account', async () => {
    const { service } = setup();
    // The guard runs before any query, so the call throws synchronously.
    expect(() => service.searchPincodes(staff, '7000', true)).toThrow(/Only administrators/);
  });

  it('marks a batch inactive, reports the count and writes an audit row', async () => {
    const { service, store } = setup();
    const result = await service.setPincodesActive(
      admin,
      { pinCodes: ['700016', '700017'], isActive: false },
      ctx,
    );

    expect(result.changed).toBe(1);
    expect(store.master.pincodes.every((row) => row.isActive === false)).toBe(true);
    expect(store.audits.at(-1)).toMatchObject({
      action: 'master_data.updated',
      entityId: 'pin_codes',
      changedFieldKeys: ['is_active'],
    });
  });

  it('refuses a status change for a staff account', async () => {
    const { service, store } = setup();
    await expect(
      service.setPincodesActive(staff, { pinCodes: ['700016'], isActive: false }, ctx),
    ).rejects.toThrow(/Only administrators/);
    expect(store.master.pincodes.find((row) => row.pinCode === '700016')?.isActive).toBe(true);
  });
});
