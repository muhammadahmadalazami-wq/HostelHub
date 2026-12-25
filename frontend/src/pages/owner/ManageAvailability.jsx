import { useCallback, useEffect, useState } from 'react';
import { ClipboardCheck, Clock, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import ownerService from '../../services/ownerService';
import useOwnerHostels from '../../hooks/useOwnerHostels';
import AvailabilityManager from '../../components/owner/AvailabilityManager';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

export default function ManageAvailability() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hostels, isLoading: hostelsLoading, error: hostelsError } = useOwnerHostels('ALL');
  const selectedHostelId = searchParams.get('hostelId') || '';

  const [rooms, setRooms] = useState([]);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!selectedHostelId && hostels.length > 0) {
      setSearchParams({ hostelId: hostels[0].id }, { replace: true });
    }
  }, [selectedHostelId, hostels, setSearchParams]);

  const fetchData = useCallback(async (hostelId) => {
    if (!hostelId) {
      setRooms([]);
      setHistory([]);
      return;
    }
    setIsLoading(true);
    setError('');
    const [roomsResult, historyResult] = await Promise.allSettled([
      ownerService.getRooms(hostelId),
      ownerService.getAvailabilityHistory(hostelId),
    ]);

    if (roomsResult.status === 'fulfilled') {
      const list = roomsResult.value?.data;
      setRooms(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } else {
      setRooms([]);
      setError(roomsResult.reason?.message || 'Unable to load room availability.');
    }

    if (historyResult.status === 'fulfilled') {
      const list = historyResult.value?.data;
      setHistory(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } else {
      setHistory([]);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData(selectedHostelId);
  }, [selectedHostelId, fetchData]);

  const handleSaveAvailability = async (roomId, payload) => {
    setFeedback(null);
    await ownerService.updateRoomAvailability(roomId, payload);
    setFeedback({
      variant: 'success',
      message: 'Bed availability updated and timestamp recorded.',
    });
    await fetchData(selectedHostelId);
  };

  const totalBeds = rooms.reduce((sum, r) => sum + Number(r.totalBeds ?? r.total_beds ?? 0), 0);
  const availableBeds = rooms.reduce(
    (sum, r) => sum + Number(r.availableBeds ?? r.available_beds ?? 0),
    0
  );
  const selectedHostel = hostels.find((h) => h.id === selectedHostelId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Availability Management</h2>
          <p className="mt-1 text-sm text-slate-600">
            Update available beds accurately. Students see the last recorded update timestamp rather
            than a real-time guarantee.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchData(selectedHostelId)}
          disabled={!selectedHostelId || isLoading}
          className="btn-secondary"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {hostelsError && <Alert variant="error">{hostelsError}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}
      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {/* Hostel selector & summary */}
      <div className="card p-4">
        {hostelsLoading ? (
          <Skeleton className="h-10 w-72" />
        ) : hostels.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No hostels available yet"
            description="Create a hostel and add rooms before updating availability."
            action={
              <Link to="/owner/hostels/new" className="btn-primary">
                Create Hostel
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <label htmlFor="avail-hostel-select" className="text-sm font-medium text-slate-700">
                Select Hostel:
              </label>
              <select
                id="avail-hostel-select"
                value={selectedHostelId}
                onChange={(e) => setSearchParams({ hostelId: e.target.value })}
                className="input-field sm:w-72"
              >
                {hostels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city || 'Location pending'})
                  </option>
                ))}
              </select>
            </div>

            {selectedHostel && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-lg bg-navy-50 px-3 py-1.5 font-semibold text-navy-900">
                  {availableBeds} / {totalBeds} beds available
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Last updated:{' '}
                  {formatDateTime(
                    selectedHostel.lastAvailabilityUpdate || selectedHostel.last_availability_update
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Room availability editors */}
      {selectedHostelId &&
        (isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : rooms.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No rooms to update"
            description="Add room types first in Manage Rooms so you can track bed availability."
            action={
              <Link
                to={`/owner/rooms?hostelId=${encodeURIComponent(selectedHostelId)}`}
                className="btn-primary"
              >
                Go to Manage Rooms
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {rooms.map((room) => (
              <AvailabilityManager
                key={`${room.id}-${room.updatedAt || room.updated_at || room.availableBeds}`}
                room={room}
                onSave={handleSaveAvailability}
              />
            ))}
          </div>
        ))}

      {/* Update History */}
      {selectedHostelId && (
        <section className="card p-5" aria-labelledby="availability-history-heading">
          <h3 id="availability-history-heading" className="text-base font-semibold text-navy-900">
            Availability Update History
          </h3>
          {history.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No availability update records returned yet for this hostel.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Timestamp</th>
                    <th className="py-2 pr-4 font-semibold">Room Type</th>
                    <th className="py-2 pr-4 font-semibold">Previous</th>
                    <th className="py-2 pr-4 font-semibold">Updated</th>
                    <th className="py-2 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {history.map((entry) => (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap py-2.5 pr-4">
                        {formatDateTime(entry.createdAt || entry.created_at)}
                      </td>
                      <td className="py-2.5 pr-4 font-medium">
                        {entry.roomType || entry.room?.type || 'Room'}
                      </td>
                      <td className="py-2.5 pr-4">
                        {entry.previousAvailableBeds ?? entry.previous_available_beds ?? '—'}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-navy-900">
                        {entry.newAvailableBeds ?? entry.new_available_beds ?? '—'}
                      </td>
                      <td className="py-2.5 text-slate-500">{entry.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
