import { useCallback, useMemo, useState } from 'react';
import { Ban, RefreshCw, RotateCcw, Search, UserCheck } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import AdminDataTable from '../../components/admin/AdminDataTable';
import ApprovalActions from '../../components/admin/ApprovalActions';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import { formatDate } from '../../utils/formatters';
import { ACCOUNT_STATUS } from '../../utils/statusHelpers';

export default function ManageOwners() {
  const fetcher = useCallback((params) => adminService.getOwners(params), []);
  const { items, isLoading, error, refetch } = useAdminModeration(fetcher);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filteredOwners = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((o) =>
      [o.fullName, o.email, o.phone].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [items, searchTerm]);

  const handleStatusDecision = async (ownerId, status, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      await adminService.updateUserStatus(ownerId, { status, reason });
      setFeedback({ variant: 'success', message: `Owner account updated to ${status}.` });
      await refetch();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to update owner status.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.fullName || 'Owner'}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (row) => <span className="text-xs">{row.phone || '—'}</span>,
    },
    {
      key: 'verification',
      label: 'Verification',
      render: (row) => (
        <OwnerStatusBadge
          status={row.verificationStatus || row.ownerProfile?.verificationStatus || 'NOT_SUBMITTED'}
        />
      ),
    },
    {
      key: 'accountStatus',
      label: 'Account Status',
      render: (row) => <OwnerStatusBadge status={row.status || ACCOUNT_STATUS.ACTIVE} />,
    },
    {
      key: 'hostels',
      label: 'Listings',
      render: (row) => <span className="text-xs font-semibold">{row.hostelCount ?? row._count?.hostels ?? '—'}</span>,
    },
    {
      key: 'joined',
      label: 'Joined',
      render: (row) => <span className="whitespace-nowrap text-xs">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const isSuspended = String(row.status || '').toUpperCase() === ACCOUNT_STATUS.SUSPENDED;
        return (
          <ApprovalActions
            isProcessing={isProcessing}
            onDecision={(key, reason) => handleStatusDecision(row.id, key, reason)}
            actions={
              isSuspended
                ? [
                    {
                      key: ACCOUNT_STATUS.ACTIVE,
                      label: 'Restore',
                      variant: 'approve',
                      icon: RotateCcw,
                    },
                  ]
                : [
                    {
                      key: ACCOUNT_STATUS.SUSPENDED,
                      label: 'Suspend',
                      variant: 'danger',
                      icon: Ban,
                      requireReason: true,
                      confirmTitle: 'Suspend Owner Account?',
                    },
                  ]
            }
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Manage Owners</h2>
          <p className="mt-1 text-sm text-slate-600">
            View registered hostel owners, verification statuses, listing counts, and account controls.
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
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search owners by name, email, or phone..."
            aria-label="Search owners"
            className="input-field py-2 pl-9"
          />
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        rows={filteredOwners}
        isLoading={isLoading}
        emptyIcon={UserCheck}
        emptyTitle="No owners found"
        emptyDescription="Registered hostel owners will appear here."
      />
    </div>
  );
}
