import { useCallback, useMemo, useState } from 'react';
import { Ban, RefreshCw, RotateCcw, Search, Users } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import AdminDataTable from '../../components/admin/AdminDataTable';
import ApprovalActions from '../../components/admin/ApprovalActions';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import { formatDate } from '../../utils/formatters';
import { ACCOUNT_STATUS } from '../../utils/statusHelpers';

const ROLE_FILTERS = ['ALL', 'STUDENT', 'OWNER', 'ADMIN'];

export default function AdminUsers() {
  const fetcher = useCallback((params) => adminService.getUsers(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    role: 'ALL',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((u) =>
      [u.fullName, u.email, u.role].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [items, searchTerm]);

  const handleStatusChange = async (userId, status, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      await adminService.updateUserStatus(userId, { status, reason });
      setFeedback({ variant: 'success', message: `User status updated to ${status}.` });
      await refetch();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to update user status.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.fullName || 'User'}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {row.role}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Account Status',
      render: (row) => <OwnerStatusBadge status={row.status || ACCOUNT_STATUS.ACTIVE} />,
    },
    {
      key: 'createdAt',
      label: 'Registered',
      render: (row) => <span className="whitespace-nowrap text-xs">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const isSuspended = String(row.status || '').toUpperCase() === ACCOUNT_STATUS.SUSPENDED;
        const isAdmin = String(row.role || '').toUpperCase() === 'ADMIN';
        if (isAdmin) {
          return <span className="text-xs text-slate-400">Protected</span>;
        }
        return (
          <ApprovalActions
            isProcessing={isProcessing}
            onDecision={(status, reason) => handleStatusChange(row.id, status, reason)}
            actions={
              isSuspended
                ? [{ key: ACCOUNT_STATUS.ACTIVE, label: 'Restore', variant: 'approve', icon: RotateCcw }]
                : [
                    {
                      key: ACCOUNT_STATUS.SUSPENDED,
                      label: 'Suspend',
                      variant: 'danger',
                      icon: Ban,
                      requireReason: true,
                      confirmTitle: 'Suspend User Account?',
                      confirmDescription:
                        'Controlled suspension preserves records and audit history without hard deletion.',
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
          <h2 className="text-2xl font-bold text-navy-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-600">
            Search users, filter by role, and apply controlled account suspension or restoration.
            Important records are never hard-deleted here.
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
            placeholder="Search by name or email..."
            aria-label="Search users"
            className="input-field py-2 pl-9"
          />
        </div>

        <select
          aria-label="Filter users by role"
          value={params.role}
          onChange={(e) => setParams((prev) => ({ ...prev, role: e.target.value }))}
          className="input-field sm:w-44"
        >
          {ROLE_FILTERS.map((role) => (
            <option key={role} value={role}>
              {role === 'ALL' ? 'All Roles' : role}
            </option>
          ))}
        </select>
      </div>

      <AdminDataTable
        columns={columns}
        rows={filtered}
        isLoading={isLoading}
        emptyIcon={Users}
        emptyTitle="No users found"
        emptyDescription="No accounts match the selected search or role filter."
      />
    </div>
  );
}
