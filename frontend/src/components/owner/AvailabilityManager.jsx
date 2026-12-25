import { useState } from 'react';
import { Loader2, Minus, Plus, Save } from 'lucide-react';
import { formatCurrencyPKR, formatDateTime } from '../../utils/formatters';

export default function AvailabilityManager({ room, onSave }) {
  const totalBeds = Number(room.totalBeds ?? room.total_beds ?? 0);
  const initialAvailable = Number(room.availableBeds ?? room.available_beds ?? 0);
  const initialIsAvailable =
    typeof room.isAvailable === 'boolean'
      ? room.isAvailable
      : typeof room.is_available === 'boolean'
        ? room.is_available
        : true;

  const [availableBeds, setAvailableBeds] = useState(initialAvailable);
  const [isAvailable, setIsAvailable] = useState(initialIsAvailable);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const statusLabel = !isAvailable
    ? { text: 'Unavailable', className: 'bg-slate-100 text-slate-700 border-slate-200' }
    : availableBeds === 0
      ? { text: 'Full', className: 'bg-red-50 text-red-700 border-red-200' }
      : { text: 'Available', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' };

  const adjustBeds = (delta) => {
    setError('');
    setAvailableBeds((prev) => Math.max(0, Math.min(totalBeds, Number(prev) + delta)));
  };

  const handleSave = async () => {
    const num = Number(availableBeds);
    if (!Number.isInteger(num) || num < 0) {
      setError('Available beds cannot be negative.');
      return;
    }
    if (num > totalBeds) {
      setError(`Available beds cannot exceed total beds (${totalBeds}).`);
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await onSave(room.id, {
        availableBeds: num,
        isAvailable,
        note,
      });
      setNote('');
    } catch (err) {
      setError(err?.message || 'Unable to update availability.');
    } finally {
      setIsSaving(false);
    }
  };

  const roomTypeLabel = String(room.type || room.roomType || room.room_type || 'ROOM').replace(/_/g, ' ');

  return (
    <div className="card p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold text-navy-900">{roomTypeLabel} Room</h4>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusLabel.className}`}>
              {statusLabel.text}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Rent: {formatCurrencyPKR(room.monthlyRent ?? room.monthly_rent)} / month · Capacity:{' '}
            {totalBeds} beds
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Last updated: {formatDateTime(room.updatedAt || room.updated_at || room.lastAvailabilityUpdate)}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustBeds(-1)}
              disabled={availableBeds <= 0 || isSaving}
              aria-label={`Decrease available beds for ${roomTypeLabel}`}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <input
              type="number"
              min="0"
              max={totalBeds}
              step="1"
              value={availableBeds}
              onChange={(e) => {
                setError('');
                setAvailableBeds(e.target.value === '' ? '' : Number(e.target.value));
              }}
              aria-label={`Available beds for ${roomTypeLabel}`}
              className="input-field w-20 py-1.5 text-center font-semibold"
            />

            <button
              type="button"
              onClick={() => adjustBeds(1)}
              disabled={availableBeds >= totalBeds || isSaving}
              aria-label={`Increase available beds for ${roomTypeLabel}`}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="ml-1 text-xs text-slate-500">/ {totalBeds}</span>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
            />
            <span>Active</span>
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note for update history (e.g., 1 bed vacated today)"
          aria-label={`Update note for ${roomTypeLabel}`}
          className="input-field flex-1 py-2 text-xs"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary py-2 text-xs"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isSaving ? 'Updating...' : 'Update Availability'}</span>
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
