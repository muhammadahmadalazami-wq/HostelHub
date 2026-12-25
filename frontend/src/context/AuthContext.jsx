import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearAuthToken, getAuthToken, setAuthToken, setUnauthorizedHandler } from '../services/apiClient';
import authService from '../services/authService';
import { ownerService } from '../services/ownerService';
import { adminService } from '../services/adminService';

const AuthContext = createContext(null);

function extractSession(response) {
  const payload = response?.data || response || {};
  const user = payload.user || payload.owner || payload.admin || null;
  const token = payload.token || payload.accessToken || null;
  return { user, token };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    clearAuthToken();
    setUser(null);
    setSessionExpiredMessage(message);
  }, []);

  const refreshSession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsInitializing(false);
      return null;
    }

    try {
      const response = await authService.getCurrentUser();
      const { user: fetchedUser } = extractSession(response);
      setUser(fetchedUser);
      setSessionExpiredMessage('');
      return fetchedUser;
    } catch {
      clearAuthToken();
      setUser(null);
      return null;
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((err) => {
      clearSession(err?.message || 'Your session has expired. Please log in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const loginOwner = useCallback(async ({ email, password, rememberMe = false }) => {
    const response = await ownerService.login({ email, password, rememberMe });
    const { user: authenticatedUser, token } = extractSession(response);

    if (token) {
      setAuthToken(token, { rememberMe });
    }
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }
    setSessionExpiredMessage('');
    return { response, user: authenticatedUser };
  }, []);

  const loginAdmin = useCallback(async ({ email, password }) => {
    const response = await adminService.login({ email, password });
    const { user: authenticatedUser, token } = extractSession(response);

    // Admin tokens are kept in sessionStorage only (never persisted across browser restarts).
    if (token) {
      setAuthToken(token, { rememberMe: false });
    }
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }
    setSessionExpiredMessage('');
    return { response, user: authenticatedUser };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend logout fails (e.g., expired token / offline)
    } finally {
      clearSession('');
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      sessionExpiredMessage,
      clearSessionExpiredMessage: () => setSessionExpiredMessage(''),
      setUser,
      refreshSession,
      loginOwner,
      loginAdmin,
      logout,
    }),
    [user, isInitializing, sessionExpiredMessage, refreshSession, loginOwner, loginAdmin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
