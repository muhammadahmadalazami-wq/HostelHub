import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Lock, Shield } from 'lucide-react';
import Alert from '../../components/common/Alert';
import PasswordInput from '../../components/common/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { hasRole, isAccountSuspended, ROLES } from '../../utils/permissionHelpers';

const adminLoginSchema = z.object({
  email: z.string().trim().min(1, 'Email address is required.').email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

/**
 * Restricted Administrator Sign-In.
 * Security rule: Public admin registration does NOT exist.
 * Admin accounts are provisioned through a secure authorized process only.
 */
export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAdmin, sessionExpiredMessage, clearSessionExpiredMessage, logout } = useAuth();
  const [serverError, setServerError] = useState('');
  const isSubmittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setServerError('');
    clearSessionExpiredMessage();

    try {
      const { user } = await loginAdmin({
        email: values.email,
        password: values.password,
      });

      if (user && !hasRole(user, [ROLES.ADMIN])) {
        await logout();
        setServerError('Access denied. This portal is restricted to authorized administrators.');
        return;
      }

      if (isAccountSuspended(user)) {
        await logout();
        setServerError('This administrator account is suspended or disabled.');
        return;
      }

      const redirectTarget = location.state?.from?.pathname;
      const safeTarget =
        redirectTarget && redirectTarget.startsWith('/admin/') ? redirectTarget : '/admin/dashboard';
      navigate(safeTarget, { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Invalid administrator credentials. Please try again.');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">HostelHub Admin Console</h1>
          <p className="mt-1 text-sm text-slate-400">
            Authorized platform administrators only
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-white p-6 shadow-2xl sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {sessionExpiredMessage && (
              <Alert variant="warning" title="Session expired" onDismiss={clearSessionExpiredMessage}>
                {sessionExpiredMessage}
              </Alert>
            )}

            {serverError && (
              <Alert variant="error" title="Sign in denied">
                {serverError}
              </Alert>
            )}

            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@hostelhub.pk"
                aria-invalid={Boolean(errors.email)}
                className={`input-field ${errors.email ? 'input-error' : ''}`}
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <PasswordInput
              id="admin-password"
              label="Password"
              autoComplete="current-password"
              placeholder="Enter administrator password"
              error={errors.password?.message}
              {...register('password')}
            />

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? 'Verifying credentials...' : 'Sign In to Admin Console'}</span>
            </button>
          </form>

          <p className="mt-5 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span>
              Public admin registration is disabled. All administrative logins and moderation actions
              are validated and logged server-side.
            </span>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          <Link to="/" className="hover:text-white hover:underline">
            ← Return to HostelHub Home
          </Link>
        </p>
      </div>
    </div>
  );
}
