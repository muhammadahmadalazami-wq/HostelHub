import { useCallback, useState } from 'react';
import { CheckCircle2, EyeOff, MessageSquareWarning, RefreshCw, Trash2 } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import ApprovalActions from '../../components/admin/ApprovalActions';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

const STATUS_TABS = ['FLAGGED', 'VISIBLE', 'HIDDEN', 'REMOVED', 'ALL'];

export default function ManageReviews() {
  const fetcher = useCallback((params) => adminService.getReviews(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    status: 'FLAGGED',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleModerate = async (reviewId, action, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      await adminService.moderateReview(reviewId, { action, reason });
      setFeedback({ variant: 'success', message: `Review moderation decision (${action}) recorded.` });
      await refetch();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to moderate review.' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Review Moderation</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review reported student ratings and comments. Never fabricate verified-visit status if
            it is not recorded by the backend.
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
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reviews by status">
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
              {status}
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
          icon={MessageSquareWarning}
          title="No reviews awaiting moderation"
          description="Flagged or reported reviews matching this filter will appear here."
        />
      ) : (
        <div className="space-y-4">
          {items.map((review) => (
            <article key={review.id} className="card space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    {review.hostelName || review.hostel?.name || 'Hostel'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    By {review.studentName || review.student?.fullName || 'Student'} · Rating:{' '}
                    <strong className="text-navy-900">{review.rating ?? '—'} / 5</strong> ·{' '}
                    {formatDateTime(review.createdAt || review.created_at)}
                  </p>
                </div>
                <OwnerStatusBadge status={review.status || 'FLAGGED'} />
              </div>

              {(review.flagReason || review.moderationReason) && (
                <Alert variant="warning" className="py-2 text-xs">
                  Flag reason: {review.flagReason || review.moderationReason}
                </Alert>
              )}

              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {review.comment || review.body || 'No written comment.'}
              </p>

              <div className="border-t border-slate-100 pt-3">
                <ApprovalActions
                  isProcessing={isProcessing}
                  onDecision={(action, reason) => handleModerate(review.id, action, reason)}
                  actions={[
                    { key: 'RETAIN', label: 'Retain Review', variant: 'approve', icon: CheckCircle2 },
                    {
                      key: 'HIDE',
                      label: 'Hide',
                      variant: 'secondary',
                      icon: EyeOff,
                      requireReason: true,
                      confirmTitle: 'Hide Review?',
                    },
                    {
                      key: 'REMOVE',
                      label: 'Remove',
                      variant: 'danger',
                      icon: Trash2,
                      requireReason: true,
                      confirmTitle: 'Remove Policy-Violating Review?',
                    },
                  ]}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
