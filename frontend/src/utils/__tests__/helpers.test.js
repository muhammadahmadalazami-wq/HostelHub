import { describe, expect, it } from 'vitest';
import { getStatusMeta } from '../statusHelpers';
import { getOwnerVerificationStatus, hasRole, isAccountSuspended } from '../permissionHelpers';
import { formatCurrencyPKR, getInitials } from '../formatters';

describe('Utility helpers', () => {
  it('returns readable status metadata', () => {
    expect(getStatusMeta('VERIFIED').label).toBe('Verified');
    expect(getStatusMeta('DRAFT').label).toBe('Draft');
    expect(getStatusMeta('UNDER_REVIEW').label).toBe('Under Review');
  });

  it('checks roles and suspension status accurately', () => {
    expect(hasRole({ role: 'owner' }, ['OWNER'])).toBe(true);
    expect(hasRole({ role: 'STUDENT' }, ['OWNER', 'ADMIN'])).toBe(false);
    expect(isAccountSuspended({ status: 'SUSPENDED' })).toBe(true);
    expect(isAccountSuspended({ status: 'ACTIVE' })).toBe(false);
    expect(getOwnerVerificationStatus({ ownerProfile: { verification_status: 'PENDING' } })).toBe('PENDING');
  });

  it('formats currency and initials', () => {
    expect(formatCurrencyPKR(18000)).toContain('18,000');
    expect(formatCurrencyPKR(null)).toBe('Not set');
    expect(getInitials('Muhammad Ahmad')).toBe('MA');
  });
});
