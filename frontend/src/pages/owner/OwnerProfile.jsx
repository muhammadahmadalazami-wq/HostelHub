import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Lock, RefreshCw, Save } from 'lucide-react';
import ownerService from '../../services/ownerService';
import { useAuth } from '../../context/AuthContext';
import VerificationStatus from '../../components/owner/VerificationStatus';
import Alert from '../../components/common/Alert';
import Skeleton from '../../components/common/Skeleton';
import { getOwnerVerificationStatus, isEmailVerified } from '../../utils/permissionHelpers';

const PHONE_REGEX = /^[+]?[\d\s\-()]{10,16}$/;

const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Full name must be at least 3 characters.')
    .max(100, 'Full name must not exceed 100 characters.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required.')
    .regex(PHONE_REGEX, 'Please enter a valid contact phone number (10–16 digits).'),
  address: z.string().trim().max(250, 'Address must not exceed 250 characters.').optional(),
});

export default function OwnerProfile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
    },
  });

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await ownerService.getProfile();
      const data = response?.data || response || {};
      const resolved = data.profile || data.user || data;
      setProfile(resolved);
      reset({
        fullName: resolved.fullName || resolved.full_name || '',
        phone: resolved.phone || resolved.phoneNumber || '',
        address: resolved.address || resolved.ownerProfile?.address || '',
      });
    } catch (err) {
      setLoadError(err?.message || 'Unable to load your profile right now.');
    } finally {
      setIsLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const onSubmit = async (values) => {
    setSaveError('');
    setSaveSuccess('');
    try {
      const response = await ownerService.updateProfile({
        fullName: values.fullName,
        phone: values.phone,
        address: values.address || '',
      });
      const updated = response?.data?.user || response?.data?.profile || response?.data || {};
      const mergedProfile = { ...profile, ...updated };
      setProfile(mergedProfile);
      if (user) {
        setUser({
          ...user,
          fullName: mergedProfile.fullName || values.fullName,
          phone: mergedProfile.phone || values.phone,
        });
      }
      reset({
        fullName: values.fullName,
        phone: values.phone,
        address: values.address || '',
      });
      setSaveSuccess(response?.message || 'Profile updated successfully.');
    } catch (err) {
      setSaveError(err?.message || 'Unable to save profile changes. Please try again.');
    }
  };

  const verificationStatus = getOwnerVerificationStatus(profile || user);
  const emailVerified = isEmailVerified(profile || user);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Owner Profile</h2>
          <p className="mt-1 text-sm text-slate-600">
            View your account details and update permitted contact information.
          </p>
        </div>
        <button type="button" onClick={loadProfile} disabled={isLoading} className="btn-secondary">
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {loadError && (
        <Alert variant="error" title="Could not load profile">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{loadError}</span>
            <button type="button" onClick={loadProfile} className="text-xs font-semibold underline">
              Retry
            </button>
          </div>
        </Alert>
      )}

      {isLoading ? (
        <div className="card space-y-4 p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <>
          {/* Read-only account & verification summary */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Account Status (Read-Only)
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Role</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {String(profile?.role || user?.role || 'OWNER').toUpperCase()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email Verification</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {emailVerified ? 'Verified' : 'Pending Verification'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Owner Verification</p>
                <div className="mt-1">
                  <VerificationStatus status={verificationStatus} />
                </div>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Account role and verification status are managed exclusively by HostelHub administrators.</span>
            </p>
          </div>

          {/* Editable form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-6">
            <h3 className="text-base font-semibold text-navy-900">Contact Information</h3>

            {saveError && <Alert variant="error">{saveError}</Alert>}
            {saveSuccess && (
              <Alert variant="success" onDismiss={() => setSaveSuccess('')}>
                {saveSuccess}
              </Alert>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                readOnly
                disabled
                value={profile?.email || user?.email || ''}
                className="input-field"
              />
              <p className="mt-1 text-xs text-slate-500">
                Email address changes require a secure verification workflow and cannot be edited directly here.
              </p>
            </div>

            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                aria-invalid={Boolean(errors.fullName)}
                className={`input-field ${errors.fullName ? 'input-error' : ''}`}
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                aria-invalid={Boolean(errors.phone)}
                className={`input-field ${errors.phone ? 'input-error' : ''}`}
                {...register('phone')}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-slate-700">
                Business / Contact Address (Optional)
              </label>
              <textarea
                id="address"
                rows={3}
                placeholder="Street, sector/area, Islamabad or Rawalpindi"
                aria-invalid={Boolean(errors.address)}
                className={`input-field ${errors.address ? 'input-error' : ''}`}
                {...register('address')}
              />
              {errors.address && (
                <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="btn-primary"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
