import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { hasRole, isAccountSuspended } from '../../utils/permissionHelpers';
import LoadingSpinner from './LoadingSpinner';

/**
 * UX-level protected route guard.
 * IMPORTANT: Never rely on frontend route guards alone — Member 2's backend
 * MUST enforce authentication, role, account status, and object ownership.
 */
export default function ProtectedRoute({
  allowedRoles = [],
  redirectTo = '/owner/login',
  children,
}) {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <LoadingSpinner fullScreen label="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (isAccountSuspended(user)) {
    return <Navigate to="/unauthorized" state={{ reason: 'suspended' }} replace />;
  }

  if (allowedRoles.length > 0 && !hasRole(user, allowedRoles)) {
    return <Navigate to="/unauthorized" state={{ reason: 'forbidden', requiredRoles: allowedRoles }} replace />;
  }

  return children || <Outlet />;
}
