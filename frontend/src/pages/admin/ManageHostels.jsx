import { useCallback, useMemo, useState } from 'react';
import { Ban, Building2, CheckCircle2, RefreshCw, RotateCcw, Search } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import AdminDataTable from '../../components/admin/AdminDataTable';
import ApprovalActions from '../../components/admin/ApprovalActions';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import { formatCurrencyPKR } from '../../utils/formatters';
import { LISTING_STATUS } from '../../utils/statusHelpers';

export default function AdminManageHostels() {
  const fetcher = useCallback((params) => adminService.getHostels(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    status: 'ALL',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((h) =>
      [h.name, h.area, h.city, h.ownerName, h.owner?.email]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [items, searchTerm]);

  const handleDecision = async (hostelId, decision, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      if (decision === 'APPROVE') await adminService.approveHostel(hostelId, { reason });
      if (decision === 'SUSPEND') await adminService.suspendHostel(hostelId, { reason });
      if (decision === 'RESTORE') await adminService.restoreHostel(hostelId, { reason });
      setFeedback({ variant: 'success', message: `Hostel action (${decision}) completed.` });
      await refetch();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to update hostel status.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Hostel',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.name}</p>
          <p className="text-xs text-slate-500">{[row.category, row.area, row.city].filter(Boolean).join(' · ')}</p>
        </div>
      ),
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => <span className="text-xs">{row.ownerName || row.owner?.fullName || '—'}</span>,
    },
    {
      key: 'rent',
      label: 'Rent Range',
      render: (row) => (
        <span className="whitespace-nowrap text-xs">
          {row.rentMin != null ? `${formatCurrencyPKR(row.rentMin)} – ${formatCurrencyPKR(row.rentMax ?? row.rentMin)}` : '—'}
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
      label: 'Actions',
      render: (row) => {
        const status = String(row.status || '').toUpperCase();
        const actions = [];
        if (status === LISTING_STATUS.PENDING || status === LISTING_STATUS.UNDER_REVIEW) {
          actions.push({ key: 'APPROVE', label: 'Approve', variant: 'approve', icon: CheckCircle2 });
        }
        if (status === LISTING_STATUS.APPROVED) {
          actions.push({
            key: 'SUSPEND',
            label: 'Suspend',
            variant: 'danger',
            icon: Ban,
            requireReason: true,
            confirmTitle: 'Suspend Approved Listing?',
          });
        }
        if (status === LISTING_STATUS.SUSPENDED) {
          actions.push({ key: 'RESTORE', label: 'Restore', variant: 'secondary', icon: RotateCcw });
        }
        if (actions.length === 0) return <span className="text-xs text-slate-400">No actions</span>;
        return (
          <ApprovalActions
            actions={actions}
            isProcessing={isProcessing}
            onDecision={(key, reason) => handleDecision(row.id, key, reason)}
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Manage Hostels</h2>
          <p className="mt-1 text-sm text-slate-600">
            Search and oversee hostel listings across Islamabad and Rawalpindi.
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

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by hostel, area, city, or owner..."
            aria-label="Search hostels"
            className="input-field py-2 pl-9"
          />
        </div>
        <select
          aria-label="Filter hostels by status"
          value={params.status}
          onChange={(e) => setParams((prev) => ({ ...prev, status: e.target.value }))}
          className="input-field sm:w-48"
        >
          <option value="ALL">All Statuses</option>
          {Object.values(LISTING_STATUS).map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      <AdminDataTable
        columns={columns}
        rows={filtered}
        isLoading={isLoading}
        emptyIcon={Building2}
        emptyTitle="No hostel listings found"
        emptyDescription="No listings match your current search or filter."
      />
    </div>
  );
}
