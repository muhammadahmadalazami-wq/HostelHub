import { useCallback, useEffect, useState } from 'react';
import { MailQuestion, RefreshCw } from 'lucide-react';
import ownerService from '../../services/ownerService';
import InquiryCard from '../../components/owner/InquiryCard';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { INQUIRY_STATUS } from '../../utils/statusHelpers';

const FILTER_TABS = [
  'ALL',
  INQUIRY_STATUS.NEW,
  INQUIRY_STATUS.VIEWED,
  INQUIRY_STATUS.RESPONDED,
  INQUIRY_STATUS.CLOSED,
];

export default function OwnerInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const fetchInquiries = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = statusFilter !== 'ALL' ? { status: statusFilter } : {};
      const response = await ownerService.getInquiries(params);
      const list = response?.data;
      setInquiries(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } catch (err) {
      setInquiries([]);
      setError(err?.message || 'Unable to load student inquiries.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleUpdate = async (id, payload) => {
    setFeedback(null);
    await ownerService.updateInquiry(id, payload);
    setFeedback({ variant: 'success', message: 'Inquiry updated successfully.' });
    await fetchInquiries();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Student Inquiries</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review and respond to student questions about your hostels, rent, and facilities.
          </p>
        </div>
        <button type="button" onClick={fetchInquiries} disabled={isLoading} className="btn-secondary">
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
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter inquiries by status">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : inquiries.length === 0 ? (
        <EmptyState
          icon={MailQuestion}
          title="No inquiries found"
          description="Student inquiries matching this filter will appear here once submitted."
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
