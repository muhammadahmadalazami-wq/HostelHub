import { useState } from 'react';
import { CheckCircle2, Eye, Loader2, XCircle } from 'lucide-react';
import OwnerStatusBadge from '../owner/OwnerStatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { REPORT_STATUS } from '../../utils/statusHelpers';

export default function ReportCard({ report, onResolve }) {
  const status = String(report.status || REPORT_STATUS.OPEN).toUpperCase();
  const [resolutionNote, setResolutionNote] = useState(report.resolutionNote || '');
  const [error, setError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleAction = async (nextStatus) => {
    if (
      (nextStatus === REPORT_STATUS.RESOLVED || nextStatus === REPORT_STATUS.DISMISSED) &&
      !resolutionNote.trim()
    ) {
      setError('Please document a brief resolution note before closing this report.');
      return;
    }
    setError('');
    setIsUpdating(true);
    try {
      await onResolve(report.id, { status: nextStatus, resolutionNote: resolutionNote.trim() });
    } catch (err) {
      setError(err?.message || 'Unable to update report status.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <article className="card space-y-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-navy-900">
            {String(report.category || 'PLATFORM_VIOLATION').replace(/_/g, ' ')}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Target: <strong className="text-slate-700">{report.targetType || 'Listing'}</strong>
            {report.targetName ? ` (${report.targetName})` : ''} · Reported by:{' '}
            {report.reporterName || report.reporter?.fullName || report.reporter?.email || 'User'} ·{' '}
            {formatDateTime(report.createdAt || report.created_at)}
          </p>
        </div>
        <OwnerStatusBadge status={status} />
      </div>

      <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
        {report.reason || report.description || 'No description supplied.'}
      </p>

      {status === REPORT_STATUS.OPEN || status === REPORT_STATUS.UNDER_REVIEW ? (
        <div className="space-y-2.5 border-t border-slate-100 pt-3">
          <label htmlFor={`report-note-${report.id}`} className="block text-xs font-semibold text-slate-700">
            Resolution Note
          </label>
          <textarea
            id={`report-note-${report.id}`}
            rows={2}
            value={resolutionNote}
            onChange={(e) => {
              setResolutionNote(e.target.value);
              setError('');
            }}
            placeholder="Document investigation findings and action taken..."
            className="input-field text-xs"
          />
          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {status === REPORT_STATUS.OPEN && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => handleAction(REPORT_STATUS.UNDER_REVIEW)}
                className="btn-secondary py-1.5 text-xs"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Under Review</span>
              </button>
            )}
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleAction(REPORT_STATUS.RESOLVED)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isUpdating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Resolve Report</span>
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleAction(REPORT_STATUS.DISMISSED)}
              className="btn-secondary py-1.5 text-xs"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dismiss</span>
            </button>
          </div>
        </div>
      ) : (
        (report.resolutionNote || report.resolution_note) && (
          <p className="border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            <strong>Resolution:</strong> {report.resolutionNote || report.resolution_note}
          </p>
        )
      )}
    </article>
  );
}
