import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Plus, RefreshCw, Trash2, Wrench } from 'lucide-react';
import adminService from '../../services/adminService';
import Alert from '../../components/common/Alert';
import ConfirmModal from '../../components/common/ConfirmModal';
import Skeleton from '../../components/common/Skeleton';
import { SUPPORTED_CITIES } from '../../utils/hostelConstants';

/**
 * Manages Islamabad/Rawalpindi universities, campuses, and platform facilities.
 * Included per Flowchart PDF Page 5 ("Manage universities, campuses and facilities") and README.
 */
export default function ManageCatalog() {
  const [universities, setUniversities] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [uniName, setUniName] = useState('');
  const [uniCity, setUniCity] = useState('Islamabad');
  const [facName, setFacName] = useState('');
  const [facCode, setFacCode] = useState('');
  const [campusTargetId, setCampusTargetId] = useState('');
  const [campusName, setCampusName] = useState('');
  const [campusArea, setCampusArea] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setError('');
    const [uniRes, facRes] = await Promise.allSettled([
      adminService.getUniversities(),
      adminService.getFacilities(),
    ]);

    if (uniRes.status === 'fulfilled') {
      const list = uniRes.value?.data;
      setUniversities(Array.isArray(list) ? list : []);
    } else {
      setUniversities([]);
      setError(uniRes.reason?.message || 'Unable to load universities catalog.');
    }

    if (facRes.status === 'fulfilled') {
      const list = facRes.value?.data;
      setFacilities(Array.isArray(list) ? list : []);
    } else {
      setFacilities([]);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleAddUniversity = async (e) => {
    e.preventDefault();
    if (!uniName.trim()) return;
    setFeedback(null);
    try {
      await adminService.createUniversity({ name: uniName, city: uniCity });
      setUniName('');
      setFeedback({ variant: 'success', message: 'University added to catalog.' });
      await loadCatalog();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to add university.' });
    }
  };

  const handleAddCampus = async (e) => {
    e.preventDefault();
    if (!campusTargetId || !campusName.trim()) return;
    setFeedback(null);
    try {
      await adminService.createCampus(campusTargetId, { name: campusName, area: campusArea });
      setCampusName('');
      setCampusArea('');
      setFeedback({ variant: 'success', message: 'Campus added.' });
      await loadCatalog();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to add campus.' });
    }
  };

  const handleAddFacility = async (e) => {
    e.preventDefault();
    if (!facName.trim() || !facCode.trim()) return;
    setFeedback(null);
    try {
      await adminService.createFacility({ name: facName, code: facCode });
      setFacName('');
      setFacCode('');
      setFeedback({ variant: 'success', message: 'Facility added to catalog.' });
      await loadCatalog();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to add facility.' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === 'university') {
        await adminService.deleteUniversity(deleteTarget.item.id);
      } else {
        await adminService.deleteFacility(deleteTarget.item.id);
      }
      setFeedback({ variant: 'success', message: 'Catalog item removed.' });
      setDeleteTarget(null);
      await loadCatalog();
    } catch (err) {
      setFeedback({ variant: 'error', message: err?.message || 'Unable to delete item.' });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Universities, Campuses & Facilities</h2>
          <p className="mt-1 text-sm text-slate-600">
            Maintain reference catalogs used in hostel creation and student search filters.
          </p>
        </div>
        <button type="button" onClick={loadCatalog} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {feedback && (
        <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}
      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Universities & Campuses */}
        <section className="card space-y-4 p-5">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-navy-900">Universities & Campuses</h3>
          </div>

          <form onSubmit={handleAddUniversity} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={uniName}
              onChange={(e) => setUniName(e.target.value)}
              placeholder="University name (e.g., NUST)"
              className="input-field flex-1 py-2 text-xs"
            />
            <select
              value={uniCity}
              onChange={(e) => setUniCity(e.target.value)}
              className="input-field py-2 text-xs sm:w-36"
            >
              {SUPPORTED_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary py-2 text-xs">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          {universities.length > 0 && (
            <form onSubmit={handleAddCampus} className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-12">
              <select
                value={campusTargetId}
                onChange={(e) => setCampusTargetId(e.target.value)}
                className="input-field py-1.5 text-xs sm:col-span-4"
              >
                <option value="">Select university...</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={campusName}
                onChange={(e) => setCampusName(e.target.value)}
                placeholder="Campus name"
                className="input-field py-1.5 text-xs sm:col-span-3"
              />
              <input
                type="text"
                value={campusArea}
                onChange={(e) => setCampusArea(e.target.value)}
                placeholder="Area/Sector"
                className="input-field py-1.5 text-xs sm:col-span-3"
              />
              <button type="submit" className="btn-secondary py-1.5 text-xs sm:col-span-2">
                Add Campus
              </button>
            </form>
          )}

          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : universities.length === 0 ? (
            <p className="text-xs text-slate-500">No universities loaded from catalog yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {universities.map((u) => (
                <li key={u.id} className="flex items-start justify-between gap-2 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {u.name}{' '}
                      <span className="text-xs font-normal text-slate-500">({u.city})</span>
                    </p>
                    {Array.isArray(u.campuses) && u.campuses.length > 0 && (
                      <p className="text-xs text-slate-500">
                        Campuses: {u.campuses.map((c) => c.name).join(', ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${u.name}`}
                    onClick={() => setDeleteTarget({ type: 'university', item: u })}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Facilities */}
        <section className="card space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-brand-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-navy-900">Hostel Facilities</h3>
          </div>

          <form onSubmit={handleAddFacility} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder="Facility name (e.g., High-Speed Wi-Fi)"
              className="input-field flex-1 py-2 text-xs"
            />
            <input
              type="text"
              value={facCode}
              onChange={(e) => setFacCode(e.target.value)}
              placeholder="Code (e.g., WIFI)"
              className="input-field py-2 text-xs sm:w-32"
            />
            <button type="submit" className="btn-primary py-2 text-xs">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : facilities.length === 0 ? (
            <p className="text-xs text-slate-500">No facilities loaded from catalog yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {facilities.map((f) => (
                <li key={f.id || f.code} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{f.name}</p>
                    <p className="text-xs text-slate-500">{f.code}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${f.name}`}
                    onClick={() => setDeleteTarget({ type: 'facility', item: f })}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Catalog Item?"
        message={`Remove "${deleteTarget?.item?.name}" from the platform catalog? Existing listings referencing it should be checked server-side.`}
        confirmLabel="Remove"
        variant="danger"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
