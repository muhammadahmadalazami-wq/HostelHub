import { Ban, CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';
import OwnerStatusBadge from '../owner/OwnerStatusBadge';
import ApprovalActions from './ApprovalActions';
import { formatCurrencyPKR, formatDateTime } from '../../utils/formatters';
import { LISTING_STATUS } from '../../utils/statusHelpers';

export default function ModerationPanel({ hostel, isProcessing = false, onClose, onDecision }) {
  if (!hostel) return null;
  const status = String(hostel.status || LISTING_STATUS.PENDING).toUpperCase();
  const photos = Array.isArray(hostel.photos) ? hostel.photos : [];
  const rooms = Array.isArray(hostel.rooms) ? hostel.rooms : [];
  const facilities = Array.isArray(hostel.facilities) ? hostel.facilities : [];

  const actions = [
    {
      key: 'APPROVE',
      label: 'Approve Listing',
      variant: 'approve',
      icon: CheckCircle2,
      disabled: status === LISTING_STATUS.APPROVED,
    },
    {
      key: 'REJECT',
      label: 'Reject',
      variant: 'danger',
      icon: XCircle,
      requireReason: true,
      confirmTitle: 'Reject Hostel Listing?',
      confirmDescription: 'The owner will see this reason and can correct and resubmit the listing.',
    },
    ...(status === LISTING_STATUS.APPROVED
      ? [
          {
            key: 'SUSPEND',
            label: 'Suspend',
            variant: 'danger',
            icon: Ban,
            requireReason: true,
            confirmTitle: 'Suspend Approved Listing?',
            confirmDescription: 'This immediately removes the listing from public student search.',
          },
        ]
      : []),
    ...(status === LISTING_STATUS.SUSPENDED
      ? [
          {
            key: 'RESTORE',
            label: 'Restore Listing',
            variant: 'secondary',
            icon: RotateCcw,
          },
        ]
      : []),
  ];

  return (
    <div className="card space-y-5 p-6" aria-label="Hostel moderation review panel">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-bold text-navy-900">{hostel.name}</h3>
            <OwnerStatusBadge status={status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {[hostel.category, hostel.area, hostel.city].filter(Boolean).join(' · ')} · Owner:{' '}
            <strong className="text-slate-700">
              {hostel.ownerName || hostel.owner?.fullName || hostel.owner?.email || 'Owner'}
            </strong>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Last updated: {formatDateTime(hostel.updatedAt || hostel.updated_at)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close moderation panel"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Address</p>
          <p className="mt-1 text-slate-700">{hostel.address || 'Not provided'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact Phone</p>
          <p className="mt-1 text-slate-700">{hostel.contactPhone || hostel.contact_phone || 'Not provided'}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</p>
          <p className="mt-1 whitespace-pre-line text-slate-700">
            {hostel.description || 'No description provided.'}
          </p>
        </div>
      </div>

      {facilities.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Facilities</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {facilities.map((fac, idx) => (
              <span
                key={idx}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
              >
                {typeof fac === 'string' ? fac : fac.name || fac.code}
              </span>
            ))}
          </div>
        </div>
      )}

      {rooms.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rooms & Rent</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {rooms.map((room) => (
              <div key={room.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <p className="font-semibold text-navy-900">{room.type || room.roomType} Room</p>
                <p className="text-slate-600">
                  {formatCurrencyPKR(room.monthlyRent ?? room.monthly_rent)} / month ·{' '}
                  {room.availableBeds ?? room.available_beds ?? 0}/{room.totalBeds ?? room.total_beds ?? 0} beds
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Photographs ({photos.length})
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {photos.map((photo) => (
              <img
                key={photo.id}
                src={photo.url || photo.imageUrl || photo.image_path}
                alt={`${hostel.name} ${photo.category || 'photo'}`}
                className="h-24 w-full rounded-lg border border-slate-200 object-cover"
              />
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Moderation Decision (Recorded in Audit Log)
        </p>
        <ApprovalActions
          actions={actions}
          isProcessing={isProcessing}
          onDecision={(decision, reason) => onDecision(hostel.id, decision, reason)}
        />
      </div>
    </div>
  );
}
