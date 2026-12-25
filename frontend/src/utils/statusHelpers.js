export const VERIFICATION_STATUS = Object.freeze({
  NOT_SUBMITTED: 'NOT_SUBMITTED',
  PENDING: 'PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
});

export const LISTING_STATUS = Object.freeze({
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
  INACTIVE: 'INACTIVE',
});

export const INQUIRY_STATUS = Object.freeze({
  NEW: 'NEW',
  VIEWED: 'VIEWED',
  RESPONDED: 'RESPONDED',
  CLOSED: 'CLOSED',
});

export const VISIT_STATUS = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
  RESCHEDULED: 'RESCHEDULED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

export const REPORT_STATUS = Object.freeze({
  OPEN: 'OPEN',
  UNDER_REVIEW: 'UNDER_REVIEW',
  RESOLVED: 'RESOLVED',
  DISMISSED: 'DISMISSED',
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
  SUSPENDED: 'SUSPENDED',
  DISABLED: 'DISABLED',
});

const STATUS_META = {
  // Verification & Account
  NOT_SUBMITTED: { label: 'Not Submitted', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  PENDING: { label: 'Pending Review', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  PENDING_VERIFICATION: { label: 'Email Unverified', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  UNDER_REVIEW: { label: 'Under Review', className: 'bg-blue-50 text-blue-800 border-blue-200' },
  VERIFIED: { label: 'Verified', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  ACTIVE: { label: 'Active', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  REJECTED: { label: 'Rejected', className: 'bg-red-50 text-red-800 border-red-200' },
  SUSPENDED: { label: 'Suspended', className: 'bg-red-100 text-red-900 border-red-300' },
  DISABLED: { label: 'Disabled', className: 'bg-slate-200 text-slate-700 border-slate-300' },

  // Listings
  DRAFT: { label: 'Draft', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  APPROVED: { label: 'Approved', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  INACTIVE: { label: 'Inactive', className: 'bg-slate-100 text-slate-600 border-slate-300' },

  // Inquiries
  NEW: { label: 'New', className: 'bg-blue-50 text-blue-800 border-blue-200' },
  VIEWED: { label: 'Viewed', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  RESPONDED: { label: 'Responded', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  CLOSED: { label: 'Closed', className: 'bg-slate-100 text-slate-600 border-slate-300' },

  // Visits
  ACCEPTED: { label: 'Accepted', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  DECLINED: { label: 'Declined', className: 'bg-red-50 text-red-800 border-red-200' },
  RESCHEDULED: { label: 'Rescheduled', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  COMPLETED: { label: 'Completed', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600 border-slate-300' },

  // Reports
  OPEN: { label: 'Open', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  RESOLVED: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  DISMISSED: { label: 'Dismissed', className: 'bg-slate-100 text-slate-600 border-slate-300' },
};

export function getStatusMeta(status) {
  const key = String(status || '').toUpperCase();
  return (
    STATUS_META[key] || {
      label: status ? String(status).replace(/_/g, ' ') : 'Unknown',
      className: 'bg-slate-100 text-slate-700 border-slate-200',
    }
  );
}
