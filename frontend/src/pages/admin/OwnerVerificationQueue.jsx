import { useCallback, useEffect, useState } from 'react';
import { Lock, RefreshCw, X } from 'lucide-react';
import adminService from '../../services/adminService';
import useAdminModeration from '../../hooks/useAdminModeration';
import VerificationTable from '../../components/admin/VerificationTable';
import Alert from '../../components/common/Alert';
import { VERIFICATION_STATUS } from '../../utils/statusHelpers';

const STATUS_TABS = [
  VERIFICATION_STATUS.PENDING,
  VERIFICATION_STATUS.UNDER_REVIEW,
  VERIFICATION_STATUS.VERIFIED,
  VERIFICATION_STATUS.REJECTED,
  VERIFICATION_STATUS.SUSPENDED,
  'ALL',
];

export default function OwnerVerificationQueue() {
  const fetcher = useCallback((params) => adminService.getVerifications(params), []);
  const { items, params, setParams, isLoading, error, refetch } = useAdminModeration(fetcher, {
    status: VERIFICATION_STATUS.PENDING,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [docPreview, setDocPreview] = useState(null);
  const [docLoading, setDocLoading] = useState(false);

  // Revoke object URL on preview close/unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (docPreview?.objectUrl) {
        URL.revokeObjectURL(docPreview.objectUrl);
      }
    };
  }, [docPreview]);

  const closeDocPreview = () => {
    if (docPreview?.objectUrl) {
      URL.revokeObjectURL(docPreview.objectUrl);
    }
    setDocPreview(null);
  };

  const handleViewDocument = async (verificationId, doc) => {
    setDocLoading(true);
    setFeedback(null);
    try {
      const blob = await adminService.getVerificationDocumentBlob(verificationId, doc.id);
      const objectUrl = URL.createObjectURL(blob);
      setDocPreview({
        title: doc.fileName || doc.documentType || 'Verification Document',
        mimeType: blob.type || '',
        objectUrl,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err?.message || 'Unable to load private verification document.',
      });
    } finally {
      setDocLoading(false);
    }
  };

  const handleDecision = async (verificationId, decision, reason) => {
    setIsProcessing(true);
    setFeedback(null);
    try {
      await adminService.reviewVerification(verificationId, { decision, reason });
      setFeedback({
        variant: 'success',
        message: `Verification decision (${decision.replace(/_/g, ' ')}) recorded and audited.`,
      });
      await refetch();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err?.message || 'Unable to submit verification decision.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Owner Verification Queue</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review submitted owner documents securely and record approval, rejection, or suspension decisions.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <Alert variant="info" title="Private document access">
        <div className="flex items-start gap-2">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Documents are retrieved through authenticated admin-only requests and never exposed as
            public URLs. Owner verification is separate from individual hostel listing approval.
          </span>
        </div>
      </Alert>

      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}
      {error && <Alert variant="error">{error}</Alert>}
      {docLoading && <Alert variant="info">Loading private document securely...</Alert>}

      <div className="card p-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter verifications by status">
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

      <VerificationTable
        verifications={items}
        isLoading={isLoading}
        isProcessing={isProcessing}
        onViewDocument={handleViewDocument}
        onDecision={handleDecision}
      />

      {/* Private Document Preview Modal */}
      {docPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="private-doc-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <h3 id="private-doc-title" className="text-sm font-bold text-navy-900">
                  {docPreview.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDocPreview}
                aria-label="Close document preview"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 text-center">
              {docPreview.mimeType.includes('pdf') ? (
                <iframe
                  title={docPreview.title}
                  src={docPreview.objectUrl}
                  className="h-[70vh] w-full rounded bg-white"
                />
              ) : (
                <img
                  src={docPreview.objectUrl}
                  alt={docPreview.title}
                  className="mx-auto max-h-[70vh] rounded object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
