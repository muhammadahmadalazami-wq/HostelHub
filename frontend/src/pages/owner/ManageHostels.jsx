import { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Send,
  Power,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useOwnerHostels from '../../hooks/useOwnerHostels';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatCurrencyPKR, formatDateTime } from '../../utils/formatters';
import { LISTING_STATUS } from '../../utils/statusHelpers';

const STATUS_TABS = [
  'ALL',
  LISTING_STATUS.DRAFT,
  LISTING_STATUS.PENDING,
  LISTING_STATUS.UNDER_REVIEW,
  LISTING_STATUS.APPROVED,
  LISTING_STATUS.REJECTED,
  LISTING_STATUS.SUSPENDED,
  LISTING_STATUS.INACTIVE,
];

export default function ManageHostels() {
  const {
    hostels,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    refetch,
    submitHostel,
    toggleActive,
  } = useOwnerHostels('ALL');

  const [searchTerm, setSearchTerm] = useState('');
  const [actionFeedback, setActionFeedback] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredHostels = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return hostels;
    return hostels.filter((h) =>
      [h.name, h.area, h.city].filter(Boolean).join(' ').toLowerCase().includes(query)
    );
  }, [hostels, searchTerm]);

  const handleConfirmAction = async () => {
    if (!confirmState) return;
    setIsProcessing(true);
    setActionFeedback(null);
    try {
      if (confirmState.type === 'submit') {
        const res = await submitHostel(confirmState.hostel.id);
        setActionFeedback({
          variant: 'success',
          message: res?.message || `"${confirmState.hostel.name}" submitted for admin review.`,
        });
      } else if (confirmState.type === 'toggleActive') {
        const nextActive = !confirmState.currentlyActive;
        await toggleActive(confirmState.hostel.id, nextActive);
        setActionFeedback({
          variant: 'success',
          message: `"${confirmState.hostel.name}" is now ${nextActive ? 'active' : 'inactive'}.`,
        });
      }
      setConfirmState(null);
    } catch (err) {
      setActionFeedback({
        variant: 'error',
        message: err?.message || 'Unable to complete this action. Please try again.',
      });
      setConfirmState(null);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">My Hostels</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create private drafts, submit completed listings for admin review, and manage active hostels.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => refetch()} disabled={isLoading} className="btn-secondary">
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <Link to="/owner/hostels/new" className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Hostel</span>
          </Link>
        </div>
      </div>

      {actionFeedback && (
        <Alert
          variant={actionFeedback.variant}
          onDismiss={() => setActionFeedback(null)}
        >
          {actionFeedback.message}
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Could not load hostel listings">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => refetch()} className="text-xs font-semibold underline">
              Retry
            </button>
          </div>
        </Alert>
      )}

      {/* Filters & Search */}
      <div className="card space-y-4 p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by hostel name, area, or city..."
            aria-label="Search hostels"
            className="input-field py-2 pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter listings by status">
          {STATUS_TABS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {status === 'ALL' ? 'All' : status.replace(/_/g, ' ')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Listings */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card space-y-3 p-5">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : filteredHostels.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={statusFilter === 'ALL' && !searchTerm ? 'No hostels added yet' : 'No matching hostels'}
          description={
            statusFilter === 'ALL' && !searchTerm
              ? 'Start by creating a hostel listing. Incomplete listings can be saved privately as drafts.'
              : 'Try clearing your search or switching to another status filter.'
          }
          action={
            <Link to="/owner/hostels/new" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create First Hostel</span>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredHostels.map((hostel) => {
            const status = String(hostel.status || LISTING_STATUS.DRAFT).toUpperCase();
            const isActive = Boolean(hostel.isActive ?? hostel.is_active ?? true);
            const canSubmit = status === LISTING_STATUS.DRAFT || status === LISTING_STATUS.REJECTED;
            const isApproved = status === LISTING_STATUS.APPROVED;
            const rentMin = hostel.rentMin ?? hostel.rent_min;
            const rentMax = hostel.rentMax ?? hostel.rent_max;

            return (
              <article key={hostel.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-navy-900">
                        {hostel.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {[hostel.category, hostel.area, hostel.city].filter(Boolean).join(' · ') ||
                          'Location incomplete'}
                      </p>
                    </div>
                    <OwnerStatusBadge status={status} />
                  </div>

                  {status === LISTING_STATUS.DRAFT && (
                    <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      Private draft — hidden from students until completed and approved by an admin.
                    </p>
                  )}

                  {status === LISTING_STATUS.REJECTED && (hostel.rejectionReason || hostel.rejection_reason) && (
                    <Alert variant="error" title="Rejection reason" className="mt-3 py-2 text-xs">
                      {hostel.rejectionReason || hostel.rejection_reason}
                    </Alert>
                  )}

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500">Monthly Rent Range</dt>
                      <dd className="mt-0.5 font-semibold text-navy-900">
                        {rentMin != null && rentMax != null
                          ? `${formatCurrencyPKR(rentMin)} – ${formatCurrencyPKR(rentMax)}`
                          : rentMin != null
                            ? `From ${formatCurrencyPKR(rentMin)}`
                            : 'Add rooms to set rent'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Availability Updated</dt>
                      <dd className="mt-0.5 font-semibold text-slate-700">
                        {formatDateTime(hostel.lastAvailabilityUpdate || hostel.last_availability_update)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/owner/hostels/${hostel.id}/edit`}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{status === LISTING_STATUS.DRAFT ? 'Continue Draft' : 'Edit'}</span>
                  </Link>

                  <Link
                    to={`/owner/rooms?hostelId=${encodeURIComponent(hostel.id)}`}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Rooms</span>
                  </Link>

                  {canSubmit && (
                    <button
                      type="button"
                      onClick={() => setConfirmState({ type: 'submit', hostel })}
                      className="btn-primary py-1.5 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Submit for Review</span>
                    </button>
                  )}

                  {isApproved && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          type: 'toggleActive',
                          hostel,
                          currentlyActive: isActive,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={
          confirmState?.type === 'submit'
            ? 'Submit Listing for Admin Review?'
            : confirmState?.currentlyActive
              ? 'Hide Approved Listing?'
              : 'Activate Approved Listing?'
        }
        message={
          confirmState?.type === 'submit'
            ? `Submit "${confirmState?.hostel?.name}" for administrator review. It will only appear in student search after an admin approves it.`
            : confirmState?.currentlyActive
              ? `Setting "${confirmState?.hostel?.name}" inactive will temporarily hide it from public student search.`
              : `Setting "${confirmState?.hostel?.name}" active will make this approved listing visible in student search.`
        }
        confirmLabel={confirmState?.type === 'submit' ? 'Submit Listing' : 'Confirm'}
        isProcessing={isProcessing}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
