import { describe, expect, it } from 'vitest';
import { authorize, assertAuthorized } from './policy';
import { AppError } from './errors';
import type { Actor } from './policy';

const admin: Actor = { userId: 'admin-1', role: 'ADMIN' };
const staff: Actor = { userId: 'staff-1', role: 'STAFF' };
const otherStaff: Actor = { userId: 'staff-2', role: 'STAFF' };
const provider: Actor = { userId: 'provider-1', role: 'PROVIDER' };

describe('central RBAC policy', () => {
  it('lets an admin perform every permission with full scope', () => {
    for (const permission of [
      'provider:read',
      'provider:review',
      'user:create',
      'audit:read',
    ] as const) {
      const decision = authorize(admin, permission);
      expect(decision.allowed).toBe(true);
      expect(decision.scope).toBe('all');
    }
  });

  it('scopes a provider to its own organization in every state', () => {
    for (const status of ['draft', 'submitted', 'live', 'suspended'] as const) {
      const decision = authorize(provider, 'provider:read', {
        ownerUserId: provider.userId,
        status,
      });
      expect(decision.allowed).toBe(true);
      expect(decision.scope).toBe('own');
    }
    expect(
      authorize(provider, 'provider:read', { ownerUserId: otherStaff.userId, status: 'draft' })
        .allowed,
    ).toBe(false);
  });

  it('lets a provider edit and submit only while the application is open', () => {
    expect(
      authorize(provider, 'provider:update', { ownerUserId: provider.userId, status: 'draft' })
        .allowed,
    ).toBe(true);
    expect(
      authorize(provider, 'provider:submit', {
        ownerUserId: provider.userId,
        status: 'changes_requested',
      }).allowed,
    ).toBe(true);
    expect(
      authorize(provider, 'provider:update', { ownerUserId: provider.userId, status: 'live' })
        .allowed,
    ).toBe(false);
  });

  it('denies a provider review, administration and other providers', () => {
    for (const permission of ['provider:review', 'provider:verify', 'user:create'] as const) {
      expect(authorize(provider, permission).allowed).toBe(false);
    }
  });

  it('scopes staff reads to their own providers', () => {
    expect(authorize(staff, 'provider:read').scope).toBe('own');
    expect(
      authorize(staff, 'provider:read', { ownerUserId: staff.userId, status: 'draft' }).allowed,
    ).toBe(true);
  });

  it('denies staff reads outside draft/changes_requested', () => {
    for (const status of ['submitted', 'approved_not_live', 'live', 'suspended'] as const) {
      expect(authorize(staff, 'provider:read', { ownerUserId: staff.userId, status }).allowed).toBe(
        false,
      );
    }
  });

  it('denies staff writes to providers they did not onboard', () => {
    const decision = authorize(otherStaff, 'provider:update', {
      ownerUserId: staff.userId,
      status: 'draft',
    });
    expect(decision.allowed).toBe(false);
    expect(decision.reason).toMatch(/onboarded/i);
  });

  it('denies staff writes once the provider leaves the editable states', () => {
    const decision = authorize(staff, 'provider:submit', {
      ownerUserId: staff.userId,
      status: 'submitted',
    });
    expect(decision.allowed).toBe(false);
  });

  it('never lets staff review, verify or administer accounts', () => {
    for (const permission of [
      'provider:review',
      'provider:verify',
      'provider:suspend',
      'user:create',
      'user:read',
      'audit:read',
      'analytics:read',
    ] as const) {
      expect(authorize(staff, permission).allowed).toBe(false);
    }
  });

  it('allows staff to create providers and delete their own draft', () => {
    expect(authorize(staff, 'provider:create').allowed).toBe(true);
    expect(
      authorize(staff, 'provider:delete', { ownerUserId: staff.userId, status: 'draft' }).allowed,
    ).toBe(true);
  });

  it('throws a FORBIDDEN AppError from assertAuthorized', () => {
    expect(() => assertAuthorized(staff, 'provider:review')).toThrowError(AppError);
    try {
      assertAuthorized(staff, 'provider:review');
    } catch (error) {
      expect((error as AppError).code).toBe('FORBIDDEN');
      expect((error as AppError).status).toBe(403);
    }
  });
});
