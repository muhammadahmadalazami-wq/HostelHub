import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import HostelForm from '../../components/owner/HostelForm';
import ownerService from '../../services/ownerService';

export default function CreateHostel() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSaveDraft = async (payload) => {
    setIsSaving(true);
    setServerError('');
    try {
      const response = await ownerService.createHostel(payload);
      const created = response?.data?.hostel || response?.data || {};
      if (created.id) {
        navigate(`/owner/hostels/${created.id}/edit`, {
          replace: true,
          state: { notice: 'Draft saved! You can upload photographs or submit it for admin review when ready.' },
        });
      } else {
        navigate('/owner/hostels', { replace: true });
      }
    } catch (err) {
      setServerError(err?.message || 'Unable to save hostel draft. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndSubmit = async (payload) => {
    setIsSaving(true);
    setServerError('');
    try {
      const createRes = await ownerService.createHostel(payload);
      const created = createRes?.data?.hostel || createRes?.data || {};
      if (!created.id) {
        throw new Error('Hostel created, but no listing ID was returned to submit for review.');
      }
      await ownerService.submitHostel(created.id);
      navigate('/owner/hostels', { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Unable to submit hostel for review. Please check all required fields.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/owner/hostels"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Hostels</span>
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-navy-900">Create Hostel Listing</h2>
        <p className="mt-1 text-sm text-slate-600">
          Save an incomplete listing as a private draft anytime, or complete all required fields and
          submit it for administrator approval.
        </p>
      </div>

      <HostelForm
        isSaving={isSaving}
        serverError={serverError}
        onSaveDraft={handleSaveDraft}
        onSaveAndSubmit={handleSaveAndSubmit}
      />
    </div>
  );
}
