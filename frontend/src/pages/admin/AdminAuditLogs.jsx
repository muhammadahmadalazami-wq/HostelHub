import { useCallback, useState } from 'react';
import { History, Lock, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import AdminDataTable from '../../components/admin/AdminDataTable';
import Alert from '../../components/common/Alert';
import { formatDateTime } from '../../utils/formatters';

export default function AdminAuditLogs() {
  const fetcher = useCallback((params) => adminService.getAuditLogs(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    action: 'ALL',
  });
  const [actionInput, setActionInput] = useState('ALL');

  const columns = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (row) => (
        <span className="whitespace-nowrap text-xs">
          {formatDateTime(row.createdAt || row.created_at)}
        </span>
      ),
    },
    {
      key: 'admin',
      label: 'Administrator',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-navy-900">
            {row.adminName || row.admin?.fullName || 'Admin'}
          </p>
          <p className="text-[11px] text-slate-500">{row.admin?.email || row.adminId || ''}</p>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-navy-900">
          {row.action}
        </span>
      ),
    },
    {
      key: 'target',
      label: 'Target',
      render: (row) => (
        <span className="text-xs">
          {row.targetType || 'Record'} {row.targetId ? `(${row.targetId})` : ''}
        </span>
      ),
    },
    {
      key: 'transition',
      label: 'Status Change',
      render: (row) => (
        <span className="text-xs">
          {row.previousStatus || '—'} → <strong>{row.newStatus || '—'}</strong>
        </span>
      ),
    },
    {
      key: 'reason',
      label: 'Reason / Notes',
      render: (row) => <span className="text-xs text-slate-600">{row.reason || '—'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Admin Audit Logs</h2>
          <p className="mt-1 text-sm text-slate-600">
            Read-only history of administrative decisions recorded with server-generated timestamps.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <Alert variant="info" title="Immutable audit trail">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Audit logs cannot be edited or deleted through the interface. All records originate from
            backend-authenticated admin actions.
          </span>
        </div>
      </Alert>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <label htmlFor="audit-action-filter" className="text-sm font-medium text-slate-700">
          Filter by action:
        </label>
        <select
          id="audit-action-filter"
          value={actionInput}
          onChange={(e) => {
            setActionInput(e.target.value);
            setParams({ ...params, action: e.target.value });
          }}
          className="input-field sm:w-64"
        >
          <option value="ALL">All Actions</option>
          <option value="OWNER_VERIFICATION">Owner Verification</option>
          <option value="HOSTEL_APPROVED">Hostel Approved</option>
          <option value="HOSTEL_REJECTED">Hostel Rejected</option>
          <option value="HOSTEL_SUSPENDED">Hostel Suspended</option>
          <option value="REVIEW_MODERATED">Review Moderated</option>
          <option value="REPORT_RESOLVED">Report Resolved</option>
          <option value="USER_STATUS_UPDATED">User Status Updated</option>
          <option value="SETTINGS_UPDATED">Settings Updated</option>
        </select>
      </div>

      <AdminDataTable
        columns={columns}
        rows={items}
        isLoading={isLoading}
        emptyIcon={History}
        emptyTitle="No audit logs recorded"
        emptyDescription="Administrative verification, moderation, and user status changes will appear here."
      />
    </div>
  );
}
