import apiClient from './apiClient';

/**
 * Shared authentication service (coordinates with Member 2's /api/auth endpoints).
 */
export const authService = {
  async getCurrentUser() {
    return apiClient.get('/auth/me');
  },

  async verifyEmail(token) {
    return apiClient.post('/auth/verify-email', { token });
  },

  async resendVerificationEmail(email) {
    return apiClient.post('/auth/resend-verification', { email });
  },

  async forgotPassword(email) {
    return apiClient.post('/auth/forgot-password', { email });
  },

  async resetPassword({ token, password }) {
    return apiClient.post('/auth/reset-password', { token, password });
  },

  async logout() {
    return apiClient.post('/auth/logout');
  },
};

export default authService;
