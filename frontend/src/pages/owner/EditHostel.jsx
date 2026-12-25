import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import HostelForm from '../../components/owner/HostelForm';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import Skeleton from '../../components/common/Skeleton';
import ConfirmModal from '../../components/common/ConfirmModal';
import ownerService from '../../services/ownerService';
import { PHOTO_CATEGORIES } from '../../utils/hostelConstants';
import { LISTING_STATUS } from '../../utils/statusHelpers';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function EditHostel() {
  const { id } = useParams();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [hostel, setHostel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [isSaving, setIsSaving] = useState(false);

  // Photo state
  const [photoCategory, setPhotoCategory] = useState('HOSTEL');
  const [photoError, setPhotoError] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState(null);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const fetchHostel = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await ownerService.getHostelById(id);
      const data = response?.data?.hostel || response?.data || null;
      setHostel(data);
    } catch (err) {
      setLoadError(err?.message || 'Unable to load this hostel listing.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchHostel();
  }, [fetchHostel]);

  const handleSaveDraft = async (payload) => {
    setIsSaving(true);
    setSaveError('');
    setNotice('');
    try {
      const response = await ownerService.updateHostel(id, payload);
      setHostel((prev) => ({ ...prev, ...(response?.data?.hostel || response?.data || payload) }));
      setNotice(response?.message || 'Hostel changes saved.');
    } catch (err) {
      setSaveError(err?.message || 'Unable to save hostel changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndSubmit = async (payload) => {
    setIsSaving(true);
    setSaveError('');
    setNotice('');
    try {
      await ownerService.updateHostel(id, payload);
      const submitRes = await ownerService.submitHostel(id);
      await fetchHostel();
      setNotice(submitRes?.message || 'Listing submitted for administrator review.');
    } catch (err) {
      setSaveError(err?.message || 'Unable to submit listing for review.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    setPhotoError('');
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setPhotoError('Only JPG, PNG, and WebP images are allowed.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setPhotoError('Image size must not exceed 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('category', photoCategory);
    formData.append('photo', file);

    setIsUploadingPhoto(true);
    try {
      await ownerService.uploadHostelPhoto(id, formData);
      await fetchHostel();
      setNotice('Photograph uploaded successfully.');
    } catch (err) {
      setPhotoError(err?.message || 'Unable to upload photograph.');
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setIsDeletingPhoto(true);
    setPhotoError('');
    try {
      await ownerService.deleteHostelPhoto(id, photoToDelete.id);
      await fetchHostel();
      setPhotoToDelete(null);
      setNotice('Photograph removed.');
    } catch (err) {
      setPhotoError(err?.message || 'Unable to delete photograph.');
      setPhotoToDelete(null);
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  const status = String(hostel?.status || LISTING_STATUS.DRAFT).toUpperCase();
  const canSubmitForReview =
    status === LISTING_STATUS.DRAFT || status === LISTING_STATUS.REJECTED;
  const photos = Array.isArray(hostel?.photos) ? hostel.photos : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/owner/hostels"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to My Hostels</span>
          </Link>
          <h2 className="mt-2 text-2xl font-bold text-navy-900">
            {hostel?.name || 'Edit Hostel Listing'}
          </h2>
        </div>
        {hostel && <OwnerStatusBadge status={status} className="mt-2" />}
      </div>

      {loadError && (
        <Alert variant="error" title="Could not load hostel">
          <div className="flex items-center justify-between gap-2">
            <span>{loadError}</span>
            <button type="button" onClick={fetchHostel} className="text-xs font-semibold underline">
              Retry
            </button>
          </div>
        </Alert>
      )}

      {isLoading ? (
        <div className="card space-y-4 p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : hostel ? (
        <>
          {notice && (
            <Alert variant="success" onDismiss={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          {status === LISTING_STATUS.REJECTED && (hostel.rejectionReason || hostel.rejection_reason) && (
            <Alert variant="error" title="Listing rejected — corrections requested">
              {hostel.rejectionReason || hostel.rejection_reason}
            </Alert>
          )}

          {status === LISTING_STATUS.APPROVED && (
            <Alert variant="warning" title="Approved listing notice">
              Significant changes to an approved listing may send it back for administrator re-review
              to maintain trust and accuracy for students.
            </Alert>
          )}

          {/* Photo Management */}
          <section className="card space-y-4 p-6" aria-labelledby="photos-heading">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 id="photos-heading" className="text-base font-semibold text-navy-900">
                  Photographs
                </h3>
                <p className="text-xs text-slate-500">
                  JPG, PNG, or WebP (max 5 MB). Categorize photos as hostel, room, or facility.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Photo category"
                  value={photoCategory}
                  onChange={(e) => setPhotoCategory(e.target.value)}
                  className="input-field w-auto py-2 text-xs"
                >
                  {PHOTO_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>

                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {isUploadingPhoto ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={isUploadingPhoto}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {photoError && <Alert variant="error">{photoError}</Alert>}

            {photos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                No photographs uploaded yet. Clear hostel, room, and facility photos help your listing get approved faster.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={photo.url || photo.imageUrl || photo.image_path}
                      alt={`${hostel.name} ${photo.category || 'hostel'} photo`}
                      className="h-32 w-full object-cover"
                    />
                    <div className="flex items-center justify-between bg-white px-2.5 py-1.5 text-[11px]">
                      <span className="font-semibold text-slate-700">
                        {photo.category || 'HOSTEL'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPhotoToDelete(photo)}
                        aria-label="Delete photograph"
                        className="text-slate-500 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <HostelForm
            initialValues={hostel}
            isSaving={isSaving}
            serverError={saveError}
            canSubmitForReview={canSubmitForReview}
            draftButtonLabel={status === LISTING_STATUS.DRAFT ? 'Save Draft' : 'Save Changes'}
            submitButtonLabel={
              status === LISTING_STATUS.REJECTED ? 'Save & Resubmit' : 'Save & Submit for Review'
            }
            onSaveDraft={handleSaveDraft}
            onSaveAndSubmit={handleSaveAndSubmit}
          />
        </>
      ) : null}

      <ConfirmModal
        isOpen={Boolean(photoToDelete)}
        title="Delete Photograph?"
        message="This photograph will be permanently removed from your hostel listing."
        confirmLabel="Delete"
        variant="danger"
        isProcessing={isDeletingPhoto}
        onConfirm={handleConfirmDeletePhoto}
        onCancel={() => setPhotoToDelete(null)}
      />
    </div>
  );
}
