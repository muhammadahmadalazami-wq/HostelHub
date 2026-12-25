import { useRef, useState } from 'react';
import { FileText, Loader2, Lock, RefreshCw, ShieldCheck, UploadCloud } from 'lucide-react';
import useOwnerVerification from '../../hooks/useOwnerVerification';
import VerificationStatus from '../../components/owner/VerificationStatus';
import Alert from '../../components/common/Alert';
import Skeleton from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';
import { VERIFICATION_STATUS } from '../../utils/statusHelpers';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const DOCUMENT_TYPES = [
  { value: 'CNIC_FRONT', label: 'CNIC (Front)' },
  { value: 'CNIC_BACK', label: 'CNIC (Back)' },
  { value: 'OWNERSHIP_PROOF', label: 'Property Ownership Proof / Utility Bill' },
  { value: 'OTHER', label: 'Other Supporting Document' },
];

export default function OwnerVerification() {
  const {
    verification,
    isLoading,
    isSubmitting,
    error,
    submitError,
    clearSubmitError,
    refetch,
    submitDocuments,
  } = useOwnerVerification();

  const [documentType, setDocumentType] = useState('CNIC_FRONT');
  const [selectedFile, setSelectedFile] = useState(null);
  const [note, setNote] = useState('');
  const [fileError, setFileError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef(null);

  const status = verification?.status || VERIFICATION_STATUS.NOT_SUBMITTED;
  const canSubmit =
    status === VERIFICATION_STATUS.NOT_SUBMITTED || status === VERIFICATION_STATUS.REJECTED;

  const handleFileChange = (event) => {
    setFileError('');
    setSuccessMessage('');
    clearSubmitError();

    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setFileError('Only JPG, PNG, and PDF files are allowed.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError('File size must not exceed 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFileError('');
    setSuccessMessage('');
    clearSubmitError();

    if (!selectedFile) {
      setFileError('Please select a verification document (JPG, PNG, or PDF, max 5 MB).');
      return;
    }

    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('document', selectedFile);
    if (note.trim()) {
      formData.append('note', note.trim());
    }

    try {
      const response = await submitDocuments(formData);
      setSelectedFile(null);
      setNote('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMessage(
        response?.message || 'Verification document submitted securely for admin review.'
      );
    } catch {
      // submitError is already populated by the hook
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Owner Verification</h2>
          <p className="mt-1 text-sm text-slate-600">
            Submit required identity/ownership documents for administrator verification.
          </p>
        </div>
        <button type="button" onClick={refetch} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <Alert variant="info" title="Private document handling">
        <div className="flex items-start gap-2">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Verification documents are stored privately and reviewed only by authorized HostelHub
            administrators. They are never exposed through public hostel listings. Note that owner
            verification is separate from individual hostel listing approval.
          </span>
        </div>
      </Alert>

      {error && (
        <Alert variant="error" title="Could not load verification status">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button type="button" onClick={refetch} className="text-xs font-semibold underline">
              Retry
            </button>
          </div>
        </Alert>
      )}

      {isLoading ? (
        <div className="card space-y-4 p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <>
          {/* Current Status Card */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Current Status
                </p>
                <div className="mt-2">
                  <VerificationStatus status={status} />
                </div>
              </div>
              <div className="text-left text-xs text-slate-500 sm:text-right">
                <p>Submitted: {formatDateTime(verification?.submittedAt)}</p>
                <p className="mt-1">Reviewed: {formatDateTime(verification?.reviewedAt)}</p>
              </div>
            </div>

            {status === VERIFICATION_STATUS.REJECTED && verification?.rejectionReason && (
              <Alert variant="error" title="Rejection reason" className="mt-4">
                {verification.rejectionReason}
              </Alert>
            )}

            {status === VERIFICATION_STATUS.SUSPENDED && (
              <Alert variant="error" title="Account suspended" className="mt-4">
                Verification submissions are disabled while your account is suspended. Please contact
                HostelHub administration.
              </Alert>
            )}

            {status === VERIFICATION_STATUS.VERIFIED && (
              <Alert variant="success" title="Owner account verified" className="mt-4">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Your owner identity is verified. Each hostel listing you submit will still be
                    reviewed separately by an administrator before going live.
                  </span>
                </div>
              </Alert>
            )}

            {(status === VERIFICATION_STATUS.PENDING ||
              status === VERIFICATION_STATUS.UNDER_REVIEW) && (
              <Alert variant="warning" title="Verification in progress" className="mt-4">
                Your submitted documents are awaiting administrator review. You will be notified once
                a decision is recorded.
              </Alert>
            )}
          </div>

          {/* Submission Form */}
          {canSubmit && (
            <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
              <div>
                <h3 className="text-base font-semibold text-navy-900">
                  {status === VERIFICATION_STATUS.REJECTED
                    ? 'Resubmit Verification Document'
                    : 'Submit Verification Document'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Accepted formats: JPG, PNG, or PDF. Maximum file size: 5 MB.
                </p>
              </div>

              {successMessage && (
                <Alert variant="success" onDismiss={() => setSuccessMessage('')}>
                  {successMessage}
                </Alert>
              )}
              {submitError && <Alert variant="error">{submitError}</Alert>}
              {fileError && <Alert variant="error">{fileError}</Alert>}

              <div>
                <label
                  htmlFor="documentType"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Document Type
                </label>
                <select
                  id="documentType"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="input-field"
                >
                  {DOCUMENT_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="verificationFile"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Document File
                </label>
                <input
                  ref={fileInputRef}
                  id="verificationFile"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={handleFileChange}
                  className="block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-4 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-brand-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:border-brand-400"
                />
                {selectedFile && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                    <FileText className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    <span>
                      {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="verificationNote" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Note for Reviewer (Optional)
                </label>
                <textarea
                  id="verificationNote"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional context about your submitted document"
                  className="input-field"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{isSubmitting ? 'Uploading securely...' : 'Submit for Review'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Submitted Document History (metadata only — never public URLs) */}
          <div className="card p-6">
            <h3 className="text-base font-semibold text-navy-900">Submitted Documents</h3>
            <p className="mt-1 text-xs text-slate-500">
              For security, private document files are never exposed as public URLs.
            </p>

            {verification?.documents?.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {verification.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {doc.fileName || doc.originalName || doc.docType || 'Verification Document'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {String(doc.documentType || doc.docType || 'DOCUMENT').replace(/_/g, ' ')} ·{' '}
                          {formatDateTime(doc.submittedAt || doc.createdAt || doc.created_at)}
                        </p>
                      </div>
                    </div>
                    <VerificationStatus status={doc.status || status} showIcon={false} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No verification documents submitted yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
