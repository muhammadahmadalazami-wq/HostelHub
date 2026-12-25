import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, Save, Shield } from 'lucide-react';
import adminService from '../../services/adminService';
import Alert from '../../components/common/Alert';
import Skeleton from '../../components/common/Skeleton';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    requireOwnerVerificationBeforeListingSubmit: false,
    requireReReviewOnApprovedHostelEdit: true,
    maxPhotosPerHostel: 12,
    supportEmail: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await adminService.getSettings();
      if (res?.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      setError(err?.message || 'Unable to load platform settings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      await adminService.updateSettings({
        requireOwnerVerificationBeforeListingSubmit: Boolean(
          settings.requireOwnerVerificationBeforeListingSubmit
        ),
        requireReReviewOnApprovedHostelEdit: Boolean(settings.requireReReviewOnApprovedHostelEdit),
        maxPhotosPerHostel: Number(settings.maxPhotosPerHostel),
        supportEmail: settings.supportEmail.trim(),
      });
      setSuccess('Platform settings saved and recorded in the audit log.');
    } catch (err) {
      setError(err?.message || 'Unable to save platform settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Platform Settings</h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure operational policies enforced by the backend API.
          </p>
        </div>
        <button type="button" onClick={loadSettings} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <Alert variant="info" title="Server-enforced policy">
        <div className="flex items-start gap-2">
          <Shield className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Changes here update backend configuration only and are recorded in the admin audit log.
            Secrets, credentials, and authentication keys must never be configured via this UI.
          </span>
        </div>
      </Alert>

      {error && <Alert variant="error">{error}</Alert>}
      {success && (
        <Alert variant="success" onDismiss={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {isLoading ? (
        <div className="card space-y-4 p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="card space-y-5 p-6">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={Boolean(settings.requireOwnerVerificationBeforeListingSubmit)}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  requireOwnerVerificationBeforeListingSubmit: e.target.checked,
                }))
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
            />
            <span className="text-sm text-slate-700">
              <strong className="block text-navy-900">
                Require verified owner before listing submission
              </strong>
              When enabled, unverified owners can still save private drafts but must be verified
              before submitting listings for approval.
            </span>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={Boolean(settings.requireReReviewOnApprovedHostelEdit)}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  requireReReviewOnApprovedHostelEdit: e.target.checked,
                }))
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
            />
            <span className="text-sm text-slate-700">
              <strong className="block text-navy-900">
                Re-review approved listings after major edits
              </strong>
              Sends approved hostels back to pending review when critical details change.
            </span>
          </label>

          <div>
            <label htmlFor="max-photos" className="mb-1.5 block text-sm font-medium text-slate-700">
              Maximum Photographs per Hostel
            </label>
            <input
              id="max-photos"
              type="number"
              min="1"
              max="50"
              value={settings.maxPhotosPerHostel}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, maxPhotosPerHostel: e.target.value }))
              }
              className="input-field sm:w-40"
            />
          </div>

          <div>
            <label htmlFor="support-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Platform Support Email
            </label>
            <input
              id="support-email"
              type="email"
              placeholder="support@hostelhub.pk"
              value={settings.supportEmail}
              onChange={(e) => setSettings((prev) => ({ ...prev, supportEmail: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={isSaving} className="btn-primary">
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
