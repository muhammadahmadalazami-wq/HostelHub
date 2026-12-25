import { getStatusMeta } from '../../utils/statusHelpers';

export default function OwnerStatusBadge({ status, className = '' }) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className} ${className}`}
    >
      {meta.label}
    </span>
  );
}
