import { ShieldX } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath } from '../utils/permissionHelpers';

export default function Unauthorized() {
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const reason = location.state?.reason;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
          <ShieldX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-navy-900">
          {reason === 'suspended' ? 'Account Suspended' : 'Access Denied'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {reason === 'suspended'
            ? 'Your account is currently suspended and cannot access this portal. Please contact HostelHub administration for assistance.'
            : 'You do not have permission to view this page. Access is restricted by account role and verified on the server.'}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {isAuthenticated && reason !== 'suspended' && (
            <Link to={getDefaultDashboardPath(user)} className="btn-primary w-full">
              Go to My Dashboard
            </Link>
          )}
          <Link to="/" className="btn-secondary w-full">
            Back to Home
          </Link>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => logout()}
              className="mt-1 text-xs font-medium text-slate-500 hover:text-red-700 hover:underline"
            >
              Sign out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
