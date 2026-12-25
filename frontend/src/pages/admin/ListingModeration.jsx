import { useCallback, useState } from 'react';
import { ClipboardList, Eye, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import AdminDataTable from '../../components/admin/AdminDataTable';
import ModerationPanel from '../../components/admin/ModerationPanel';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import { formatDateTime } from '../../utils/formatters';
import { LISTING_STATUS } from '../../utils/statusHelpers';

const STATUS_TABS = [
  LISTING_STATUS.PENDING,
  LISTING_STATUS.UNDER_REVIEW,
  LISTING_STATUS.APPROVED,
  LISTING_STATUS.REJECTED,
  LISTING_STATUS.SUSPENDED,
];

export default function ListingModeration() {
  const fetcher = useCallback((params) => adminService.getHostels(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    status: LISTING_STATUS.PENDING,
  });

  const [selectedHostel, setSelectedHostel] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleOpenPanel = async (hostel) => {
    setSelectedHostel(hostel);
    try {
      const res = await adminService.getHostelById(hostel.id);
      if (res?.data) {
        setSelectedHostel(res.data.hostel || res.data);
      }
    } catch {
      // Keep list row snapshot if detail endpoint fails
    }
  };

  const handleDecision = async (hostelId, decision, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      if (decision === 'APPROVE') {
        await adminService.approveHostel(hostelId, { reason });
      } else if (decision === 'REJECT') {
        await adminService.rejectHostel(hostelId, { reason });
      } else if (decision === 'SUSPEND') {
        await adminService.suspendHostel(hostelId, { reason });
      } else if (decision === 'RESTORE') {
        await adminService.restoreHostel(hostelId, { reason });
      }
      setFeedback({
        variant: 'success',
        message: `Listing decision (${decision}) recorded in the audit log.`,
      });
      setSelectedHostel(null);
      await refetch();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err?.message || 'Unable to submit listing moderation decision.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'hostel',
      label: 'Hostel',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.name}</p>
          <p className="text-xs text-slate-500">
            {[row.category, row.area, row.city].filter(Boolean).join(' · ')}
          </p>
        </div>
      ),
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => (
        <span className="text-xs">{row.ownerName || row.owner?.fullName || row.owner?.email || '—'}</span>
      ),
    },
    {
      key: 'submitted',
      label: 'Submitted',
      render: (row) => (
        <span className="whitespace-nowrap text-xs">
          {formatDateTime(row.submittedAt || row.updatedAt)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <OwnerStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Review',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleOpenPanel(row)}
          className="btn-secondary py-1.5 text-xs"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Listing Moderation</h2>
          <p className="mt-1 text-sm text-slate-600">
            Approve, reject, or suspend individual hostel listings. Verified owners do not bypass
            listing approval.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}
      {error && <Alert variant="error">{error}</Alert>}

      <div className="card p-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter moderation queue">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={params.status === status}
              onClick={() => {
                setSelectedHostel(null);
                setParams((prev) => ({ ...prev, status }));
              }}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                params.status === status
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {selectedHostel && (
        <ModerationPanel
          hostel={selectedHostel}
          isProcessing={isProcessing}
          onClose={() => setSelectedHostel(null)}
          onDecision={handleDecision}
        />
      )}

      <AdminDataTable
        columns={columns}
        rows={items}
        isLoading={isLoading}
        emptyIcon={ClipboardList}
        emptyTitle="No listings in this queue"
        emptyDescription="Submitted hostel listings awaiting moderation will appear here."
      />
    </div>
  );
}
