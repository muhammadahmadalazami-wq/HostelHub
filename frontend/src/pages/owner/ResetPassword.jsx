import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import AuthShell from '../../components/owner/AuthShell';
import Alert from '../../components/common/Alert';
import PasswordInput from '../../components/common/PasswordInput';
import authService from '../../services/authService';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .regex(
        PASSWORD_REGEX,
        'Password must include uppercase, lowercase, a number, and a special character.'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async ({ password }) => {
    setServerError('');
    try {
      await authService.resetPassword({ token, password });
      setSuccess(true);
    } catch (err) {
      setServerError(err?.message || 'Unable to reset your password. The link may have expired.');
    }
  };

  if (!token) {
    return (
      <AuthShell title="Reset Password" subtitle="Set a new password for your account.">
        <div className="space-y-4">
          <Alert variant="error" title="Missing reset token">
            This password reset link is incomplete or invalid. Please request a new link from the login page.
          </Alert>
          <Link to="/owner/login" className="btn-secondary w-full">
            Return to Owner Login
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (success) {
    return (
      <AuthShell title="Password Updated" subtitle="You can now sign in with your new password.">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-700">Your password has been updated successfully.</p>
          <Link to="/owner/login" className="btn-primary w-full">
            Sign In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set New Password" subtitle="Choose a strong password for your HostelHub account.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <PasswordInput
          id="password"
          label="New Password"
          autoComplete="new-password"
          placeholder="Enter new password"
          error={errors.password?.message}
          helperText="Min 8 chars with uppercase, lowercase, number, and symbol."
          {...register('password')}
        />

        <PasswordInput
          id="confirmPassword"
          label="Confirm New Password"
          autoComplete="new-password"
          placeholder="Confirm new password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? 'Updating password...' : 'Update Password'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
