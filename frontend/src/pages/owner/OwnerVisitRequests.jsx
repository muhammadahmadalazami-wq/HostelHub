import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Check, CheckCheck, Clock, RefreshCw, X } from 'lucide-react';
import ownerService from '../../services/ownerService';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';
import { VISIT_STATUS } from '../../utils/statusHelpers';

const FILTER_TABS = [
  'ALL',
  VISIT_STATUS.PENDING,
  VISIT_STATUS.ACCEPTED,
  VISIT_STATUS.RESCHEDULED,
  VISIT_STATUS.COMPLETED,
  VISIT_STATUS.DECLINED,
  VISIT_STATUS.CANCELLED,
];

function VisitRequestCard({ visit, onUpdate }) {
  const status = String(visit.status || VISIT_STATUS.PENDING).toUpperCase();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const performUpdate = async (payload) => {
    setError('');
    setIsUpdating(true);
    try {
      await onUpdate(visit.id, payload);
      setRescheduleOpen(false);
      setProposedDate('');
      setProposedTime('');
      setNote('');
    } catch (err) {
      setError(err?.message || 'Unable to update visit request.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!proposedDate || !proposedTime) {
      setError('Please provide both a proposed date and time.');
      return;
    }
    await performUpdate({
      status: VISIT_STATUS.RESCHEDULED,
      proposedDate,
      proposedTime,
      responseNote: note,
    });
  };

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-navy-900">
            {visit.hostelName || visit.hostel?.name || 'Hostel'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Student: <strong className="text-slate-700">{visit.studentName || visit.student?.fullName || 'Student'}</strong>
          </p>
        </div>
        <OwnerStatusBadge status={status} />
      </div>

      <div className="mt-3 grid gap-2 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-700 sm:grid-cols-2">
        <div>
          <span className="text-slate-500">Requested Date:</span>{' '}
          <strong className="text-navy-900">{formatDate(visit.preferredDate || visit.preferred_date)}</strong>
        </div>
        <div>
          <span className="text-slate-500">Requested Time:</span>{' '}
          <strong className="text-navy-900">{visit.preferredTime || visit.preferred_time || 'Flexible'}</strong>
        </div>
        {(visit.proposedDate || visit.proposed_date) && (
          <div className="sm:col-span-2 text-indigo-800">
            <span className="font-semibold">Proposed Alternative:</span>{' '}
            {formatDate(visit.proposedDate || visit.proposed_date)}{' '}
            {visit.proposedTime || visit.proposed_time ? `at ${visit.proposedTime || visit.proposed_time}` : ''}
          </div>
        )}
      </div>

      {visit.message && (
        <p className="mt-3 text-sm text-slate-700">{visit.message}</p>
      )}

      {(visit.responseNote || visit.response_note) && (
        <p className="mt-2 text-xs text-slate-500">
          Note: {visit.responseNote || visit.response_note}
        </p>
      )}

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}

      {rescheduleOpen && (
        <form onSubmit={handleRescheduleSubmit} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`date-${visit.id}`} className="mb-1 block text-xs font-medium text-slate-700">
                Proposed Date
              </label>
              <input
                id={`date-${visit.id}`}
                type="date"
                value={proposedDate}
                onChange={(e) => setProposedDate(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor={`time-${visit.id}`} className="mb-1 block text-xs font-medium text-slate-700">
                Proposed Time
              </label>
              <input
                id={`time-${visit.id}`}
                type="time"
                value={proposedTime}
                onChange={(e) => setProposedTime(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note for the student"
            className="input-field py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRescheduleOpen(false)} className="btn-secondary py-1.5 text-xs">
              Cancel
            </button>
            <button type="submit" disabled={isUpdating} className="btn-primary py-1.5 text-xs">
              Send Proposed Time
            </button>
          </div>
        </form>
      )}

      {!rescheduleOpen && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          {status === VISIT_STATUS.PENDING && (
            <>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => performUpdate({ status: VISIT_STATUS.ACCEPTED })}
                className="btn-primary py-1.5 text-xs"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Accept Visit</span>
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setRescheduleOpen(true)}
                className="btn-secondary py-1.5 text-xs"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Propose Another Time</span>
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => performUpdate({ status: VISIT_STATUS.DECLINED })}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Decline</span>
              </button>
            </>
          )}

          {(status === VISIT_STATUS.ACCEPTED || status === VISIT_STATUS.RESCHEDULED) && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => performUpdate({ status: VISIT_STATUS.COMPLETED })}
              className="btn-primary py-1.5 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mark Visit Completed</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function OwnerVisitRequests() {
  const [visits, setVisits] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const fetchVisits = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = statusFilter !== 'ALL' ? { status: statusFilter } : {};
      const response = await ownerService.getVisits(params);
      const list = response?.data;
      setVisits(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } catch (err) {
      setVisits([]);
      setError(err?.message || 'Unable to load physical visit requests.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  const handleUpdate = async (id, payload) => {
    setFeedback(null);
    await ownerService.updateVisit(id, payload);
    setFeedback({ variant: 'success', message: 'Visit request updated.' });
    await fetchVisits();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Physical Visit Requests</h2>
          <p className="mt-1 text-sm text-slate-600">
            Accept, decline, reschedule, or mark student visits completed.
          </p>
        </div>
        <button type="button" onClick={fetchVisits} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <Alert variant="info" title="Visit request only — not an online booking">
        Accepting a request confirms only the physical visit time. HostelHub does not process
        online payments, deposits, or confirmed room reservations.
      </Alert>

      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}
      {error && <Alert variant="error">{error}</Alert>}

      <div className="card p-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter visits by status">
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
      ) : visits.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No visit requests found"
          description="Physical visit requests from students will appear here."
        />
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => (
            <VisitRequestCard key={visit.id} visit={visit} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
