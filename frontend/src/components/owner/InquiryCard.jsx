import { useState } from 'react';
import { CheckCircle2, Eye, Loader2, Send, XCircle } from 'lucide-react';
import OwnerStatusBadge from './OwnerStatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { INQUIRY_STATUS } from '../../utils/statusHelpers';

export default function InquiryCard({ inquiry, onUpdate }) {
  const status = String(inquiry.status || INQUIRY_STATUS.NEW).toUpperCase();
  const [replyOpen, setReplyOpen] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [error, setError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (nextStatus, responseMessage) => {
    setError('');
    setIsUpdating(true);
    try {
      await onUpdate(inquiry.id, { status: nextStatus, responseMessage });
      if (nextStatus === INQUIRY_STATUS.RESPONDED) {
        setReplyOpen(false);
        setResponseText('');
      }
    } catch (err) {
      setError(err?.message || 'Unable to update inquiry status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!responseText.trim()) {
      setError('Please enter a response message before sending.');
      return;
    }
    await handleStatusChange(INQUIRY_STATUS.RESPONDED, responseText.trim());
  };

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-navy-900">
            {inquiry.hostelName || inquiry.hostel?.name || 'Hostel'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            From: <strong className="text-slate-700">{inquiry.studentName || inquiry.student?.fullName || 'Student'}</strong> ·{' '}
            {formatDateTime(inquiry.createdAt || inquiry.created_at)}
          </p>
        </div>
        <OwnerStatusBadge status={status} />
      </div>

      <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
        {inquiry.message}
      </p>

      {(inquiry.responseMessage || inquiry.response_message) && (
        <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50/70 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Your response</span>
          </p>
          <p className="mt-1 text-sm text-emerald-950">
            {inquiry.responseMessage || inquiry.response_message}
          </p>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}

      {replyOpen && (
        <form onSubmit={handleReplySubmit} className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
          <label htmlFor={`reply-${inquiry.id}`} className="block text-xs font-semibold text-slate-700">
            Reply to student
          </label>
          <textarea
            id={`reply-${inquiry.id}`}
            rows={3}
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Answer the student's question clearly (rent, facilities, visiting hours)..."
            className="input-field text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setReplyOpen(false);
                setError('');
              }}
              className="btn-secondary py-1.5 text-xs"
            >
              Cancel
            </button>
            <button type="submit" disabled={isUpdating} className="btn-primary py-1.5 text-xs">
              {isUpdating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Send Response</span>
            </button>
          </div>
        </form>
      )}

      {status !== INQUIRY_STATUS.CLOSED && !replyOpen && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          {status === INQUIRY_STATUS.NEW && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusChange(INQUIRY_STATUS.VIEWED)}
              className="btn-secondary py-1.5 text-xs"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mark Viewed</span>
            </button>
          )}
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => setReplyOpen(true)}
            className="btn-primary py-1.5 text-xs"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reply</span>
          </button>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => handleStatusChange(INQUIRY_STATUS.CLOSED)}
            className="btn-secondary py-1.5 text-xs"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      )}
    </article>
  );
}
