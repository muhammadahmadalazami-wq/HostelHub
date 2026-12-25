import { useCallback, useEffect, useState } from 'react';
import { BedDouble, Edit3, Plus, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import ownerService from '../../services/ownerService';
import useOwnerHostels from '../../hooks/useOwnerHostels';
import RoomForm from '../../components/owner/RoomForm';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatCurrencyPKR, formatDateTime } from '../../utils/formatters';

export default function ManageRooms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hostels, isLoading: hostelsLoading, error: hostelsError } = useOwnerHostels('ALL');
  const selectedHostelId = searchParams.get('hostelId') || '';

  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!selectedHostelId && hostels.length > 0) {
      setSearchParams({ hostelId: hostels[0].id }, { replace: true });
    }
  }, [selectedHostelId, hostels, setSearchParams]);

  const fetchRooms = useCallback(async (hostelId) => {
    if (!hostelId) {
      setRooms([]);
      return;
    }
    setRoomsLoading(true);
    setRoomsError('');
    try {
      const response = await ownerService.getRooms(hostelId);
      const list = response?.data;
      setRooms(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } catch (err) {
      setRooms([]);
      setRoomsError(err?.message || 'Unable to load rooms for this hostel.');
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms(selectedHostelId);
  }, [selectedHostelId, fetchRooms]);

  const handleSaveRoom = async (payload) => {
    setIsSaving(true);
    setFormError('');
    setFeedback(null);
    try {
      if (editingRoom) {
        await ownerService.updateRoom(editingRoom.id, payload);
        setFeedback({ variant: 'success', message: 'Room updated successfully.' });
      } else {
        await ownerService.createRoom(selectedHostelId, payload);
        setFeedback({ variant: 'success', message: 'Room added successfully.' });
      }
      setShowForm(false);
      setEditingRoom(null);
      await fetchRooms(selectedHostelId);
    } catch (err) {
      setFormError(err?.message || 'Unable to save room details.');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedHostel = hostels.find((h) => h.id === selectedHostelId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Manage Rooms</h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure room types, monthly rent, bed capacity, and facilities for your hostels.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => fetchRooms(selectedHostelId)}
            disabled={!selectedHostelId || roomsLoading}
            className="btn-secondary"
          >
            <RefreshCw className={`h-4 w-4 ${roomsLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            disabled={!selectedHostelId}
            onClick={() => {
              setEditingRoom(null);
              setFormError('');
              setShowForm(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Room</span>
          </button>
        </div>
      </div>

      {hostelsError && <Alert variant="error">{hostelsError}</Alert>}
      {roomsError && <Alert variant="error">{roomsError}</Alert>}
      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {/* Hostel selector */}
      <div className="card p-4">
        {hostelsLoading ? (
          <Skeleton className="h-10 w-72" />
        ) : hostels.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="No hostels available yet"
            description="Create a hostel listing (even a draft) before adding room types."
            action={
              <Link to="/owner/hostels/new" className="btn-primary">
                Create Hostel
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <label htmlFor="room-hostel-select" className="text-sm font-medium text-slate-700">
                Select Hostel:
              </label>
              <select
                id="room-hostel-select"
                value={selectedHostelId}
                onChange={(e) => {
                  setShowForm(false);
                  setEditingRoom(null);
                  setSearchParams({ hostelId: e.target.value });
                }}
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
              <Link
                to={`/owner/availability?hostelId=${encodeURIComponent(selectedHostel.id)}`}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Manage bed availability →
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <section className="card p-6">
          <h3 className="mb-4 text-base font-semibold text-navy-900">
            {editingRoom ? 'Edit Room' : `Add Room to ${selectedHostel?.name || 'Hostel'}`}
          </h3>
          <RoomForm
            initialValues={editingRoom || {}}
            isSaving={isSaving}
            serverError={formError}
            submitLabel={editingRoom ? 'Update Room' : 'Add Room'}
            onSubmit={handleSaveRoom}
            onCancel={() => {
              setShowForm(false);
              setEditingRoom(null);
              setFormError('');
            }}
          />
        </section>
      )}

      {/* Room List */}
      {selectedHostelId &&
        (roomsLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="card space-y-3 p-5">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <EmptyState
            icon={BedDouble}
            title="No rooms added for this hostel"
            description="Add Single, Double, Triple, or Shared rooms with monthly rent and bed capacity."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingRoom(null);
                  setShowForm(true);
                }}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add First Room</span>
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rooms.map((room) => {
              const type = String(room.type || room.roomType || room.room_type || 'ROOM').replace(/_/g, ' ');
              const isAvailable = Boolean(room.isAvailable ?? room.is_available ?? true);
              const totalBeds = room.totalBeds ?? room.total_beds ?? 0;
              const availableBeds = room.availableBeds ?? room.available_beds ?? 0;

              return (
                <article key={room.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-navy-900">{type} Room</h3>
                        <p className="mt-0.5 text-sm font-semibold text-brand-700">
                          {formatCurrencyPKR(room.monthlyRent ?? room.monthly_rent)} / month
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          isAvailable && availableBeds > 0
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {!isAvailable ? 'Unavailable' : availableBeds === 0 ? 'Full' : 'Available'}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600">
                      Capacity: <strong className="text-navy-900">{availableBeds}</strong> available of{' '}
                      <strong className="text-navy-900">{totalBeds}</strong> total beds
                    </p>

                    {room.description && (
                      <p className="mt-2 text-xs text-slate-500">{room.description}</p>
                    )}

                    {Array.isArray(room.facilities) && room.facilities.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {room.facilities.map((fac, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {fac}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-400">
                      Updated: {formatDateTime(room.updatedAt || room.updated_at)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoom(room);
                        setFormError('');
                        setShowForm(true);
                      }}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ))}
    </div>
  );
}
