import { ACCOUNT_STATUS, VERIFICATION_STATUS } from './statusHelpers';

export const ROLES = Object.freeze({
  STUDENT: 'STUDENT',
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
});

/**
 * UX-only permission helpers.
 * Real authorization MUST always be enforced server-side by Member 2's backend.
 */
export function normalizeRole(role) {
  return String(role || '').toUpperCase();
}

export function hasRole(user, allowedRoles = []) {
  if (!user) return false;
  const userRole = normalizeRole(user.role);
  return allowedRoles.map(normalizeRole).includes(userRole);
}

export function isAccountSuspended(user) {
  if (!user) return false;
  const status = String(user.status || user.accountStatus || '').toUpperCase();
  return status === ACCOUNT_STATUS.SUSPENDED || status === ACCOUNT_STATUS.DISABLED;
}

export function isEmailVerified(user) {
  if (!user) return false;
  if (typeof user.emailVerified === 'boolean') return user.emailVerified;
  if (user.emailVerifiedAt || user.email_verified_at) return true;
  return false;
}

export function getOwnerVerificationStatus(user) {
  return String(
    user?.ownerProfile?.verificationStatus ||
      user?.ownerProfile?.verification_status ||
      user?.verificationStatus ||
      VERIFICATION_STATUS.NOT_SUBMITTED
  ).toUpperCase();
}

export function getDefaultDashboardPath(user) {
  const role = normalizeRole(user?.role);
  if (role === ROLES.ADMIN) return '/admin/dashboard';
  if (role === ROLES.OWNER) return '/owner/dashboard';
  return '/';
}
