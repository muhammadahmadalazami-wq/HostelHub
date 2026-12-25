import apiClient from './apiClient';

/**
 * Admin API service (Member 3).
 * Matches the agreed REST contract in docs/integration-guide.md (coordinated with Member 2).
 *
 * Security note:
 * - There is NO public admin registration endpoint.
 * - All endpoints require server-side ADMIN role and active account verification.
 * - Private verification documents are fetched via authenticated blob requests (never public URLs).
 */
export const adminService = {
  async login({ email, password }) {
    return apiClient.post('/admin/login', {
      email: email.trim().toLowerCase(),
      password,
    });
  },

  async getDashboard() {
    return apiClient.get('/admin/dashboard');
  },

  // Owners & Verification Queue
  async getOwners(params = {}) {
    return apiClient.get('/admin/owners', { params });
  },

  async getVerifications(params = {}) {
    return apiClient.get('/admin/verifications', { params });
  },

  async getVerificationDocumentBlob(verificationId, docId) {
    return apiClient.get(
      `/admin/verifications/${encodeURIComponent(verificationId)}/documents/${encodeURIComponent(docId)}`,
      { responseType: 'blob' }
    );
  },

  async reviewVerification(id, { decision, reason }) {
    return apiClient.patch(`/admin/verifications/${encodeURIComponent(id)}`, {
      decision,
      reason: reason ? String(reason).trim() : '',
    });
  },

  // Hostel Listings Moderation
  async getHostels(params = {}) {
    return apiClient.get('/admin/hostels', { params });
  },

  async getHostelById(id) {
    return apiClient.get(`/admin/hostels/${encodeURIComponent(id)}`);
  },

  async approveHostel(id, { reason = '' } = {}) {
    return apiClient.patch(`/admin/hostels/${encodeURIComponent(id)}/approve`, {
      reason: String(reason).trim(),
    });
  },

  async rejectHostel(id, { reason }) {
    return apiClient.patch(`/admin/hostels/${encodeURIComponent(id)}/reject`, {
      reason: String(reason).trim(),
    });
  },

  async suspendHostel(id, { reason }) {
    return apiClient.patch(`/admin/hostels/${encodeURIComponent(id)}/suspend`, {
      reason: String(reason).trim(),
    });
  },

  async restoreHostel(id, { reason = '' } = {}) {
    return apiClient.patch(`/admin/hostels/${encodeURIComponent(id)}/restore`, {
      reason: String(reason).trim(),
    });
  },

  // Reviews Moderation
  async getReviews(params = {}) {
    return apiClient.get('/admin/reviews', { params });
  },

  async moderateReview(id, { action, reason }) {
    return apiClient.patch(`/admin/reviews/${encodeURIComponent(id)}/moderate`, {
      action,
      reason: reason ? String(reason).trim() : '',
    });
  },

  // Reports
  async getReports(params = {}) {
    return apiClient.get('/admin/reports', { params });
  },

  async resolveReport(id, { status, resolutionNote }) {
    return apiClient.patch(`/admin/reports/${encodeURIComponent(id)}`, {
      status,
      resolutionNote: resolutionNote ? String(resolutionNote).trim() : '',
    });
  },

  // Users
  async getUsers(params = {}) {
    return apiClient.get('/admin/users', { params });
  },

  async updateUserStatus(id, { status, reason }) {
    return apiClient.patch(`/admin/users/${encodeURIComponent(id)}/status`, {
      status,
      reason: reason ? String(reason).trim() : '',
    });
  },

  // Audit Logs & Settings
  async getAuditLogs(params = {}) {
    return apiClient.get('/admin/audit-logs', { params });
  },

  async getSettings() {
    return apiClient.get('/admin/settings');
  },

  async updateSettings(payload) {
    return apiClient.patch('/admin/settings', payload);
  },

  // Catalog Management (Flowchart PDF Page 5 & README)
  async getUniversities() {
    return apiClient.get('/universities');
  },

  async createUniversity({ name, city }) {
    return apiClient.post('/admin/universities', {
      name: String(name).trim(),
      city,
    });
  },

  async createCampus(universityId, { name, area }) {
    return apiClient.post(`/admin/universities/${encodeURIComponent(universityId)}/campuses`, {
      name: String(name).trim(),
      area: area ? String(area).trim() : '',
    });
  },

  async deleteUniversity(id) {
    return apiClient.delete(`/admin/universities/${encodeURIComponent(id)}`);
  },

  async getFacilities() {
    return apiClient.get('/facilities');
  },

  async createFacility({ name, code }) {
    return apiClient.post('/admin/facilities', {
      name: String(name).trim(),
      code: String(code).trim().toUpperCase(),
    });
  },

  async deleteFacility(id) {
    return apiClient.delete(`/admin/facilities/${encodeURIComponent(id)}`);
  },
};

export default adminService;
