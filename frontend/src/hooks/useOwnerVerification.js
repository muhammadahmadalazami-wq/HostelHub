import { useCallback, useEffect, useState } from 'react';
import ownerService from '../services/ownerService';
import { VERIFICATION_STATUS } from '../utils/statusHelpers';

/**
 * Manages owner verification status retrieval and private document submission.
 */
export default function useOwnerVerification() {
  const [verification, setVerification] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchVerification = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await ownerService.getVerification();
      const payload = response?.data || response || {};
      setVerification({
        status: String(
          payload.status || payload.verificationStatus || payload.verification_status || VERIFICATION_STATUS.NOT_SUBMITTED
        ).toUpperCase(),
        rejectionReason: payload.rejectionReason || payload.rejection_reason || '',
        submittedAt: payload.submittedAt || payload.submitted_at || null,
        reviewedAt: payload.reviewedAt || payload.reviewed_at || null,
        documents: Array.isArray(payload.documents) ? payload.documents : [],
      });
    } catch (err) {
      setVerification(null);
      setError(err?.message || 'Unable to load owner verification status.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVerification();
  }, [fetchVerification]);

  const submitDocuments = useCallback(
    async (formData) => {
      setIsSubmitting(true);
      setSubmitError('');
      try {
        const response = await ownerService.submitVerification(formData);
        await fetchVerification();
        return response;
      } catch (err) {
        const message = err?.message || 'Unable to submit verification documents. Please try again.';
        setSubmitError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchVerification]
  );

  return {
    verification,
    isLoading,
    isSubmitting,
    error,
    submitError,
    clearSubmitError: () => setSubmitError(''),
    refetch: fetchVerification,
    submitDocuments,
  };
}
