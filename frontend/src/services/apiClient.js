import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 15000;

const TOKEN_STORAGE_KEY = 'hostelhub_auth_token';

let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

/**
 * Retrieves the active auth token from sessionStorage (default) or localStorage (remember-me).
 * Never stores passwords or sensitive profile payloads.
 */
export function getAuthToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token, { rememberMe = false } = {}) {
  clearAuthToken();
  if (!token) return;
  try {
    if (rememberMe) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function clearAuthToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Normalizes Axios errors into a consistent shape matching HostelHub's API envelope:
 * { success: false, status, message, errors, code }
 */
export function normalizeApiError(error) {
  if (error?.code === 'ECONNABORTED') {
    return {
      success: false,
      status: 0,
      message: 'The request timed out. Please check your connection and try again.',
      errors: [],
      code: 'TIMEOUT',
    };
  }

  if (!error?.response) {
    return {
      success: false,
      status: 0,
      message: 'Unable to reach the server. Please verify the backend API is running and your network is available.',
      errors: [],
      code: 'NETWORK_ERROR',
    };
  }

  const { status, data } = error.response;
  const fallbackMessages = {
    400: 'Please review the submitted details and try again.',
    401: 'Authentication failed or your session has expired. Please log in again.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource was not found.',
    409: 'This record already exists or conflicts with the current state.',
    422: 'Some submitted fields are invalid.',
    429: 'Too many requests. Please wait a moment and try again.',
    500: 'An unexpected server error occurred. Please try again later.',
  };

  return {
    success: false,
    status,
    message: (typeof data?.message === 'string' && data.message.trim()) || fallbackMessages[status] || 'Request failed.',
    errors: Array.isArray(data?.errors) ? data.errors : [],
    code: data?.code || null,
  };
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalized = normalizeApiError(error);
    const requestUrl = error?.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/login') ||
      requestUrl.includes('/register') ||
      requestUrl.includes('/forgot-password') ||
      requestUrl.includes('/reset-password') ||
      requestUrl.includes('/verify-email');

    if (normalized.status === 401 && !isAuthAttempt) {
      clearAuthToken();
      if (typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback(normalized);
      }
    }

    return Promise.reject(normalized);
  }
);

export default apiClient;
