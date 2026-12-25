import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Send, Trash2 } from 'lucide-react';
import Alert from '../common/Alert';
import ownerService from '../../services/ownerService';
import {
  CANONICAL_FACILITIES,
  HOSTEL_CATEGORIES,
  SUPPORTED_CITIES,
} from '../../utils/hostelConstants';

function normalizeInitialValues(initial = {}) {
  return {
    name: initial.name || '',
    description: initial.description || '',
    category: initial.category || 'BOYS',
    city: initial.city || 'Islamabad',
    area: initial.area || '',
    address: initial.address || '',
    contactPhone: initial.contactPhone || initial.contact_phone || '',
    latitude: initial.latitude ?? '',
    longitude: initial.longitude ?? '',
    rules: initial.rules || '',
    timings: initial.timings || '',
    facilities: Array.isArray(initial.facilities)
      ? initial.facilities.map((f) => (typeof f === 'string' ? f : f.code || f.id || f.name))
      : [],
    nearbyUniversities: Array.isArray(initial.nearbyUniversities || initial.nearby_universities)
      ? (initial.nearbyUniversities || initial.nearby_universities).map((u) => ({
          universityId: u.universityId || u.university_id || '',
          campusId: u.campusId || u.campus_id || '',
          universityName: u.universityName || u.university?.name || '',
          campusName: u.campusName || u.campus?.name || '',
          distanceKm: u.distanceKm ?? u.distance_km ?? '',
        }))
      : [],
  };
}

function validateForMode(values, mode) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Hostel name is required (at least 2 characters) to save even a draft.';
  }

  if (mode === 'submit') {
    if (!values.description.trim() || values.description.trim().length < 20) {
      errors.description = 'Description must be at least 20 characters before submitting for review.';
    }
    if (!values.category) {
      errors.category = 'Please select Boys or Girls hostel.';
    }
    if (!SUPPORTED_CITIES.includes(values.city)) {
      errors.city = 'City must be Islamabad or Rawalpindi.';
    }
    if (!values.area.trim()) {
      errors.area = 'Area / sector is required.';
    }
    if (!values.address.trim()) {
      errors.address = 'Full address is required.';
    }
    if (!values.contactPhone.trim()) {
      errors.contactPhone = 'Contact phone number is required.';
    }
  }

  if (values.latitude !== '' && (Number.isNaN(Number(values.latitude)) || Number(values.latitude) < -90 || Number(values.latitude) > 90)) {
    errors.latitude = 'Latitude must be between -90 and 90.';
  }
  if (values.longitude !== '' && (Number.isNaN(Number(values.longitude)) || Number(values.longitude) < -180 || Number(values.longitude) > 180)) {
    errors.longitude = 'Longitude must be between -180 and 180.';
  }

  return errors;
}

function buildPayload(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    category: values.category,
    city: values.city,
    area: values.area.trim(),
    address: values.address.trim(),
    contactPhone: values.contactPhone.trim(),
    latitude: values.latitude === '' ? null : Number(values.latitude),
    longitude: values.longitude === '' ? null : Number(values.longitude),
    rules: values.rules.trim(),
    timings: values.timings.trim(),
    facilities: values.facilities,
    nearbyUniversities: values.nearbyUniversities
      .filter((u) => u.universityName.trim() || u.universityId)
      .map((u) => ({
        universityId: u.universityId || undefined,
        campusId: u.campusId || undefined,
        universityName: u.universityName.trim(),
        campusName: u.campusName.trim(),
        distanceKm: u.distanceKm === '' ? null : Number(u.distanceKm),
      })),
  };
}

export default function HostelForm({
  initialValues,
  isSaving = false,
  serverError = '',
  canSubmitForReview = true,
  draftButtonLabel = 'Save as Draft',
  submitButtonLabel = 'Save & Submit for Review',
  onSaveDraft,
  onSaveAndSubmit,
}) {
  const [values, setValues] = useState(() => normalizeInitialValues(initialValues));
  const [errors, setErrors] = useState({});
  const [facilityOptions, setFacilityOptions] = useState(CANONICAL_FACILITIES);
  const [universityCatalog, setUniversityCatalog] = useState([]);
  const [activeAction, setActiveAction] = useState(null);

  useEffect(() => {
    setValues(normalizeInitialValues(initialValues));
  }, [initialValues]);

  useEffect(() => {
    let active = true;
    ownerService
      .getFacilities()
      .then((res) => {
        if (!active) return;
        const list = res?.data;
        if (Array.isArray(list) && list.length > 0) {
          setFacilityOptions(
            list.map((item) => ({
              code: item.code || item.slug || item.id || item.name,
              name: item.name,
            }))
          );
        }
      })
      .catch(() => {
        // Keep canonical facility taxonomy when catalog API is not yet reachable
      });

    ownerService
      .getUniversities()
      .then((res) => {
        if (!active) return;
        const list = res?.data;
        if (Array.isArray(list)) {
          setUniversityCatalog(list);
        }
      })
      .catch(() => {
        // Optional suggestions list
      });

    return () => {
      active = false;
    };
  }, []);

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

  const toggleFacility = (code) => {
    setValues((prev) => {
      const exists = prev.facilities.includes(code);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((item) => item !== code)
          : [...prev.facilities, code],
      };
    });
  };

  const addUniversityRow = () => {
    setValues((prev) => ({
      ...prev,
      nearbyUniversities: [
        ...prev.nearbyUniversities,
        { universityId: '', campusId: '', universityName: '', campusName: '', distanceKm: '' },
      ],
    }));
  };

  const updateUniversityRow = (index, field, val) => {
    setValues((prev) => ({
      ...prev,
      nearbyUniversities: prev.nearbyUniversities.map((row, i) =>
        i === index ? { ...row, [field]: val } : row
      ),
    }));
  };

  const removeUniversityRow = (index) => {
    setValues((prev) => ({
      ...prev,
      nearbyUniversities: prev.nearbyUniversities.filter((_, i) => i !== index),
    }));
  };

  const handleAction = async (mode) => {
    const validationErrors = validateForMode(values, mode);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setActiveAction(mode);
    try {
      const payload = buildPayload(values);
      if (mode === 'draft') {
        await onSaveDraft?.(payload);
      } else {
        await onSaveAndSubmit?.(payload);
      }
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleAction('draft');
      }}
      noValidate
      className="space-y-6"
    >
      {serverError && (
        <Alert variant="error" title="Could not save hostel">
          {serverError}
        </Alert>
      )}

      {Object.keys(errors).length > 0 && (
        <Alert variant="warning" title="Please complete the highlighted fields">
          Drafts only require a hostel name. Submitting for admin review requires all basic details,
          location, and contact information.
        </Alert>
      )}

      {/* Basic Information */}
      <section className="card space-y-4 p-6">
        <div>
          <h3 className="text-base font-semibold text-navy-900">Basic Information</h3>
          <p className="text-xs text-slate-500">
            Incomplete listings can be saved privately as drafts and finished later.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="hostel-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Hostel Name <span className="text-red-500">*</span>
            </label>
            <input
              id="hostel-name"
              type="text"
              placeholder="e.g., Green View Boys Hostel"
              value={values.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={Boolean(errors.name)}
              className={`input-field ${errors.name ? 'input-error' : ''}`}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="hostel-category" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="hostel-category"
              value={values.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={`input-field ${errors.category ? 'input-error' : ''}`}
            >
              {HOSTEL_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="hostel-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
              Contact Phone
            </label>
            <input
              id="hostel-phone"
              type="tel"
              placeholder="+92 300 1234567"
              value={values.contactPhone}
              onChange={(e) => updateField('contactPhone', e.target.value)}
              className={`input-field ${errors.contactPhone ? 'input-error' : ''}`}
            />
            {errors.contactPhone && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.contactPhone}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="hostel-description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="hostel-description"
              rows={4}
              placeholder="Describe the environment, study atmosphere, nearby transport, and accommodation highlights..."
              value={values.description}
              onChange={(e) => updateField('description', e.target.value)}
              className={`input-field ${errors.description ? 'input-error' : ''}`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Location & Map */}
      <section className="card space-y-4 p-6">
        <h3 className="text-base font-semibold text-navy-900">Location</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hostel-city" className="mb-1.5 block text-sm font-medium text-slate-700">
              City
            </label>
            <select
              id="hostel-city"
              value={values.city}
              onChange={(e) => updateField('city', e.target.value)}
              className={`input-field ${errors.city ? 'input-error' : ''}`}
            >
              {SUPPORTED_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {errors.city && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.city}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="hostel-area" className="mb-1.5 block text-sm font-medium text-slate-700">
              Area / Sector
            </label>
            <input
              id="hostel-area"
              type="text"
              placeholder="e.g., H-12, G-10, Satellite Town"
              value={values.area}
              onChange={(e) => updateField('area', e.target.value)}
              className={`input-field ${errors.area ? 'input-error' : ''}`}
            />
            {errors.area && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.area}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="hostel-address" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Address
            </label>
            <input
              id="hostel-address"
              type="text"
              placeholder="House / Plaza number, street, sector/block"
              value={values.address}
              onChange={(e) => updateField('address', e.target.value)}
              className={`input-field ${errors.address ? 'input-error' : ''}`}
            />
            {errors.address && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.address}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="hostel-lat" className="mb-1.5 block text-sm font-medium text-slate-700">
              Latitude (Optional)
            </label>
            <input
              id="hostel-lat"
              type="number"
              step="any"
              placeholder="e.g., 33.6426"
              value={values.latitude}
              onChange={(e) => updateField('latitude', e.target.value)}
              className={`input-field ${errors.latitude ? 'input-error' : ''}`}
            />
            {errors.latitude && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.latitude}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="hostel-lng" className="mb-1.5 block text-sm font-medium text-slate-700">
              Longitude (Optional)
            </label>
            <input
              id="hostel-lng"
              type="number"
              step="any"
              placeholder="e.g., 72.9904"
              value={values.longitude}
              onChange={(e) => updateField('longitude', e.target.value)}
              className={`input-field ${errors.longitude ? 'input-error' : ''}`}
            />
            {errors.longitude && (
              <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                {errors.longitude}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="card space-y-4 p-6">
        <div>
          <h3 className="text-base font-semibold text-navy-900">Facilities</h3>
          <p className="text-xs text-slate-500">
            Select available facilities. Facility quality ratings are reviewed separately by students.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {facilityOptions.map((facility) => {
            const checked = values.facilities.includes(facility.code);
            return (
              <label
                key={facility.code}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                  checked
                    ? 'border-brand-600 bg-brand-50 text-brand-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFacility(facility.code)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                />
                <span>{facility.name}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Nearby Universities */}
      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-navy-900">Nearby Universities & Distance</h3>
            <p className="text-xs text-slate-500">
              Help students discover your hostel near their campus in Islamabad or Rawalpindi.
            </p>
          </div>
          <button type="button" onClick={addUniversityRow} className="btn-secondary py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add University</span>
          </button>
        </div>

        {universityCatalog.length > 0 && (
          <datalist id="university-catalog-options">
            {universityCatalog.map((u) => (
              <option key={u.id || u.name} value={u.name} />
            ))}
          </datalist>
        )}

        {values.nearbyUniversities.length === 0 ? (
          <p className="text-xs text-slate-500">No nearby universities added yet.</p>
        ) : (
          <div className="space-y-3">
            {values.nearbyUniversities.map((row, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    University
                  </label>
                  <input
                    type="text"
                    list="university-catalog-options"
                    placeholder="e.g., NUST, FAST, COMSATS"
                    value={row.universityName}
                    onChange={(e) => updateUniversityRow(idx, 'universityName', e.target.value)}
                    className="input-field py-2"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Campus (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., H-12 Campus"
                    value={row.campusName}
                    onChange={(e) => updateUniversityRow(idx, 'campusName', e.target.value)}
                    className="input-field py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Distance (km)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="1.5"
                    value={row.distanceKm}
                    onChange={(e) => updateUniversityRow(idx, 'distanceKm', e.target.value)}
                    className="input-field py-2"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeUniversityRow(idx)}
                    aria-label={`Remove university row ${idx + 1}`}
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:border-red-200 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rules & Timings */}
      <section className="card space-y-4 p-6">
        <h3 className="text-base font-semibold text-navy-900">Rules & Timings</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hostel-timings" className="mb-1.5 block text-sm font-medium text-slate-700">
              Gate / Visiting Timings
            </label>
            <input
              id="hostel-timings"
              type="text"
              placeholder="e.g., Gate closes at 11:00 PM; visits 10 AM – 6 PM"
              value={values.timings}
              onChange={(e) => updateField('timings', e.target.value)}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="hostel-rules" className="mb-1.5 block text-sm font-medium text-slate-700">
              Hostel Rules
            </label>
            <textarea
              id="hostel-rules"
              rows={3}
              placeholder="List important house rules (quiet hours, guests policy, smoking policy, etc.)"
              value={values.rules}
              onChange={(e) => updateField('rules', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={isSaving}
          onClick={() => handleAction('draft')}
          className="btn-secondary"
        >
          {isSaving && activeAction === 'draft' ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{draftButtonLabel}</span>
        </button>

        {canSubmitForReview && (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleAction('submit')}
            className="btn-primary"
          >
            {isSaving && activeAction === 'submit' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{submitButtonLabel}</span>
          </button>
        )}
      </div>
    </form>
  );
}
