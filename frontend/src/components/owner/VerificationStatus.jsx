import { ShieldAlert, ShieldCheck, ShieldEllipsis, ShieldX } from 'lucide-react';
import { getStatusMeta, VERIFICATION_STATUS } from '../../utils/statusHelpers';

const ICONS = {
  [VERIFICATION_STATUS.VERIFIED]: ShieldCheck,
  [VERIFICATION_STATUS.PENDING]: ShieldEllipsis,
  [VERIFICATION_STATUS.UNDER_REVIEW]: ShieldEllipsis,
  [VERIFICATION_STATUS.REJECTED]: ShieldX,
  [VERIFICATION_STATUS.SUSPENDED]: ShieldAlert,
  [VERIFICATION_STATUS.NOT_SUBMITTED]: ShieldAlert,
};

export default function VerificationStatus({ status = VERIFICATION_STATUS.NOT_SUBMITTED, showIcon = true, className = '' }) {
  const normalized = String(status || VERIFICATION_STATUS.NOT_SUBMITTED).toUpperCase();
  const meta = getStatusMeta(normalized);
  const Icon = ICONS[normalized] || ShieldAlert;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.className} ${className}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  );
}
