import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import AuthShell from '../../components/owner/AuthShell';
import Alert from '../../components/common/Alert';
import PasswordInput from '../../components/common/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import { hasRole, isAccountSuspended, isEmailVerified, ROLES } from '../../utils/permissionHelpers';

const ownerLoginSchema = z.object({
  email: z.string().trim().min(1, 'Email address is required.').email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

const forgotPasswordSchema = z.object({
  resetEmail: z.string().trim().min(1, 'Email address is required.').email('Please enter a valid email address.'),
});

export default function OwnerLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginOwner, sessionExpiredMessage, clearSessionExpiredMessage, logout } = useAuth();

  const [serverError, setServerError] = useState('');
  const [statusNotice, setStatusNotice] = useState(null);
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [forgotResult, setForgotResult] = useState(null);
  const isSubmittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ownerLoginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const {
    register: registerForgot,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors, isSubmitting: isSendingReset },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { resetEmail: '' },
  });

  const onSubmit = async (values) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setServerError('');
    setStatusNotice(null);
    clearSessionExpiredMessage();

    try {
      const { user } = await loginOwner({
        email: values.email,
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });

      if (user && !hasRole(user, [ROLES.OWNER])) {
        await logout();
        setServerError('This portal is for hostel owners only. Please use the correct login page for your role.');
        return;
      }

      if (isAccountSuspended(user)) {
        await logout();
        setServerError('Your owner account has been suspended. Please contact HostelHub administration.');
        return;
      }

      if (user && !isEmailVerified(user)) {
        setStatusNotice({
          variant: 'warning',
          title: 'Email verification required',
          message: 'Please verify your email address to unlock all owner features.',
        });
      }

      const redirectTarget = location.state?.from?.pathname;
      const safeTarget =
        redirectTarget && redirectTarget.startsWith('/owner/') ? redirectTarget : '/owner/dashboard';
      navigate(safeTarget, { replace: true });
    } catch (err) {
      if (err?.code === 'EMAIL_NOT_VERIFIED') {
        setStatusNotice({
          variant: 'warning',
          title: 'Email not verified',
          message: err.message || 'Please check your inbox and verify your email before logging in.',
          canResend: true,
        });
      } else if (err?.code === 'ACCOUNT_SUSPENDED') {
        setServerError(err.message || 'Your account is suspended. Please contact support.');
      } else {
        setServerError(err?.message || 'Invalid email or password. Please try again.');
      }
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const handleResendVerification = async () => {
    const email = getValues('email')?.trim();
    if (!email) {
      setServerError('Enter your email address above first so we can resend the verification link.');
      return;
    }
    try {
      await authService.resendVerificationEmail(email);
      setStatusNotice({
        variant: 'success',
        title: 'Verification email sent',
        message: 'If an unverified owner account exists for that email, a new verification link has been sent.',
      });
    } catch (err) {
      setServerError(err?.message || 'Unable to resend verification email right now.');
    }
  };

  const onForgotSubmit = async ({ resetEmail }) => {
    setForgotResult(null);
    try {
      await authService.forgotPassword(resetEmail.trim().toLowerCase());
      setForgotResult({
        variant: 'success',
        message: 'If an account matches that email, a password reset link has been sent.',
      });
    } catch (err) {
      setForgotResult({
        variant: 'error',
        message: err?.message || 'Could not process your password reset request.',
      });
    }
  };

  return (
    <AuthShell
      title={showForgotForm ? 'Reset Password' : 'Owner Sign In'}
      subtitle={
        showForgotForm
          ? 'Enter your registered owner email to receive a password reset link.'
          : 'Sign in to manage your hostels, rooms, inquiries, and visit requests.'
      }
      footer={
        showForgotForm ? (
          <button
            type="button"
            onClick={() => {
              setShowForgotForm(false);
              setForgotResult(null);
            }}
            className="font-semibold text-brand-700 hover:underline"
          >
            Back to Owner Sign In
          </button>
        ) : (
          <>
            New hostel owner?{' '}
            <Link to="/owner/register" className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">
              Create an account
            </Link>
          </>
        )
      }
    >
      {showForgotForm ? (
        <form onSubmit={handleForgotSubmit(onForgotSubmit)} noValidate className="space-y-4">
          {forgotResult && <Alert variant={forgotResult.variant}>{forgotResult.message}</Alert>}

          <div>
            <label htmlFor="resetEmail" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="resetEmail"
              type="email"
              autoComplete="email"
              placeholder="owner@example.com"
              aria-invalid={Boolean(forgotErrors.resetEmail)}
              className={`input-field ${forgotErrors.resetEmail ? 'input-error' : ''}`}
              {...registerForgot('resetEmail')}
            />
            {forgotErrors.resetEmail && (
              <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {forgotErrors.resetEmail.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={isSendingReset} className="btn-primary w-full">
            {isSendingReset && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSendingReset ? 'Sending reset link...' : 'Send Reset Link'}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {sessionExpiredMessage && (
            <Alert variant="warning" title="Session ended" onDismiss={clearSessionExpiredMessage}>
              {sessionExpiredMessage}
            </Alert>
          )}

          {serverError && (
            <Alert variant="error" title="Sign in failed">
              {serverError}
            </Alert>
          )}

          {statusNotice && (
            <Alert variant={statusNotice.variant} title={statusNotice.title}>
              <p>{statusNotice.message}</p>
              {statusNotice.canResend && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="mt-2 text-xs font-semibold underline hover:opacity-80"
                >
                  Resend verification email
                </button>
              )}
            </Alert>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="owner@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className={`input-field ${errors.email ? 'input-error' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <p id="login-email-error" className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <PasswordInput
            id="password"
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between gap-2 text-sm">
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                {...register('rememberMe')}
              />
              <span>Remember me on this device</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setShowForgotForm(true);
                setServerError('');
              }}
              className="font-medium text-brand-700 hover:text-brand-800 hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>
      )}
    </AuthShell>
  );
}
