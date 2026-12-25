import { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import Alert from '../common/Alert';
import { ROOM_TYPES } from '../../utils/hostelConstants';

function normalizeRoom(initial = {}) {
  return {
    type: initial.type || initial.roomType || initial.room_type || 'SINGLE',
    monthlyRent: initial.monthlyRent ?? initial.monthly_rent ?? '',
    totalBeds: initial.totalBeds ?? initial.total_beds ?? 1,
    availableBeds: initial.availableBeds ?? initial.available_beds ?? 0,
    facilities: Array.isArray(initial.facilities)
      ? initial.facilities.join(', ')
      : initial.facilities || '',
    description: initial.description || '',
    isAvailable:
      typeof initial.isAvailable === 'boolean'
        ? initial.isAvailable
        : typeof initial.is_available === 'boolean'
          ? initial.is_available
          : true,
  };
}

function validateRoom(values) {
  const errors = {};
  const rent = Number(values.monthlyRent);
  const totalBeds = Number(values.totalBeds);
  const availableBeds = Number(values.availableBeds);

  if (values.monthlyRent === '' || Number.isNaN(rent) || rent <= 0) {
    errors.monthlyRent = 'Monthly rent must be a positive amount in PKR.';
  }
  if (!Number.isInteger(totalBeds) || totalBeds < 1) {
    errors.totalBeds = 'Total beds must be a whole number of at least 1.';
  }
  if (!Number.isInteger(availableBeds) || availableBeds < 0) {
    errors.availableBeds = 'Available beds cannot be negative.';
  } else if (Number.isInteger(totalBeds) && availableBeds > totalBeds) {
    errors.availableBeds = 'Available beds cannot exceed total beds.';
  }

  return errors;
}

export default function RoomForm({
  initialValues,
  isSaving = false,
  serverError = '',
  submitLabel = 'Save Room',
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(() => normalizeRoom(initialValues));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(normalizeRoom(initialValues));
    setErrors({});
  }, [initialValues]);

  const updateField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateRoom(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      type: values.type,
      monthlyRent: Number(values.monthlyRent),
      totalBeds: Number(values.totalBeds),
      availableBeds: Number(values.availableBeds),
      facilities: values.facilities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      description: values.description.trim(),
      isAvailable: Boolean(values.isAvailable),
    };

    await onSubmit?.(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && <Alert variant="error">{serverError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="room-type" className="mb-1.5 block text-sm font-medium text-slate-700">
            Room Type
          </label>
          <select
            id="room-type"
            value={values.type}
            onChange={(e) => updateField('type', e.target.value)}
            className="input-field"
          >
            {ROOM_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {rt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="room-rent" className="mb-1.5 block text-sm font-medium text-slate-700">
            Monthly Rent (PKR)
          </label>
          <input
            id="room-rent"
            type="number"
            min="1"
            step="100"
            placeholder="e.g., 18000"
            value={values.monthlyRent}
            onChange={(e) => updateField('monthlyRent', e.target.value)}
            aria-invalid={Boolean(errors.monthlyRent)}
            className={`input-field ${errors.monthlyRent ? 'input-error' : ''}`}
          />
          {errors.monthlyRent && (
            <p className="mt-1 text-xs font-medium text-red-600" role="alert">
              {errors.monthlyRent}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="room-total-beds" className="mb-1.5 block text-sm font-medium text-slate-700">
            Total Beds
          </label>
          <input
            id="room-total-beds"
            type="number"
            min="1"
            step="1"
            value={values.totalBeds}
            onChange={(e) => updateField('totalBeds', e.target.value)}
            aria-invalid={Boolean(errors.totalBeds)}
            className={`input-field ${errors.totalBeds ? 'input-error' : ''}`}
          />
          {errors.totalBeds && (
            <p className="mt-1 text-xs font-medium text-red-600" role="alert">
              {errors.totalBeds}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="room-available-beds" className="mb-1.5 block text-sm font-medium text-slate-700">
            Available Beds
          </label>
          <input
            id="room-available-beds"
            type="number"
            min="0"
            step="1"
            value={values.availableBeds}
            onChange={(e) => updateField('availableBeds', e.target.value)}
            aria-invalid={Boolean(errors.availableBeds)}
            className={`input-field ${errors.availableBeds ? 'input-error' : ''}`}
          />
          {errors.availableBeds && (
            <p className="mt-1 text-xs font-medium text-red-600" role="alert">
              {errors.availableBeds}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="room-facilities" className="mb-1.5 block text-sm font-medium text-slate-700">
            Room Facilities (comma-separated, optional)
          </label>
          <input
            id="room-facilities"
            type="text"
            placeholder="e.g., Attached bath, Study table, Cupboard, Fan"
            value={values.facilities}
            onChange={(e) => updateField('facilities', e.target.value)}
            className="input-field"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="room-description" className="mb-1.5 block text-sm font-medium text-slate-700">
            Room Description (Optional)
          </label>
          <textarea
            id="room-description"
            rows={2}
            placeholder="Additional details about bed layout, sunlight, balcony, etc."
            value={values.description}
            onChange={(e) => updateField('description', e.target.value)}
            className="input-field"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={values.isAvailable}
              onChange={(e) => updateField('isAvailable', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
            />
            <span>Mark this room type as currently available for inquiries</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={isSaving} className="btn-secondary">
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        )}
        <button type="submit" disabled={isSaving} className="btn-primary">
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSaving ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
