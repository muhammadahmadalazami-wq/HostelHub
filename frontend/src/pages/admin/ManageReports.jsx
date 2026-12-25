import { useCallback, useState } from 'react';
import { Flag, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import ReportCard from '../../components/admin/ReportCard';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { REPORT_STATUS } from '../../utils/statusHelpers';

const STATUS_TABS = [
  REPORT_STATUS.OPEN,
  REPORT_STATUS.UNDER_REVIEW,
  REPORT_STATUS.RESOLVED,
  REPORT_STATUS.DISMISSED,
  'ALL',
];

export default function ManageReports() {
  const fetcher = useCallback((params) => adminService.getReports(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    status: REPORT_STATUS.OPEN,
  });
  const [feedback, setFeedback] = useState(null);

  const handleResolve = async (reportId, payload) => {
    setFeedback(null);
    await adminService.resolveReport(reportId, payload);
    setFeedback({ variant: 'success', message: 'Report status updated and audited.' });
    await refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Report Management</h2>
          <p className="mt-1 text-sm text-slate-600">
            Investigate reports about misleading info, photos, inappropriate content, or suspicious activity.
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
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reports by status">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={params.status === status}
              onClick={() => setParams((prev) => ({ ...prev, status }))}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                params.status === status
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status === 'ALL' ? 'All' : status.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No reports found"
          description="Submitted reports matching this status will appear here."
        />
      ) : (
        <div className="space-y-4">
          {items.map((report) => (
            <ReportCard key={report.id} report={report} onResolve={handleResolve} />
          ))}
        </div>
      )}
    </div>
  );
}
