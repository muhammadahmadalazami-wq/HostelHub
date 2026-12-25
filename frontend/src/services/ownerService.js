import apiClient from './apiClient';

/**
 * Owner API service (Member 3).
 * Matches the agreed REST contract in docs/integration-guide.md (coordinated with Member 2).
 *
 * Security note:
 * - Never sends client-selected `role`, `ownerId`, `verificationStatus`, or listing approval status.
 * - Backend must derive identity and permissions from the authenticated token/session.
 */
export const ownerService = {
  async register({ fullName, email, password, phone, acceptedTerms }) {
    return apiClient.post('/owner/register', {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone.trim(),
      acceptedTerms: Boolean(acceptedTerms),
    });
  },

  async login({ email, password, rememberMe = false }) {
    return apiClient.post('/owner/login', {
      email: email.trim().toLowerCase(),
      password,
      rememberMe: Boolean(rememberMe),
    });
  },

  async getDashboard() {
    return apiClient.get('/owner/dashboard');
  },

  async getProfile() {
    return apiClient.get('/owner/profile');
  },

  async updateProfile({ fullName, phone, address }) {
    // Only permitted profile fields are sent; role, email, and verification status are server-controlled.
    return apiClient.put('/owner/profile', {
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: typeof address === 'string' ? address.trim() : '',
    });
  },

  async getVerification() {
    return apiClient.get('/owner/verification');
  },

  async submitVerification(formData) {
    return apiClient.post('/owner/verification', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async getNotifications() {
    return apiClient.get('/notifications');
  },

  async markNotificationRead(id) {
    return apiClient.patch(`/notifications/${encodeURIComponent(id)}/read`);
  },

  async getHostels(params = {}) {
    return apiClient.get('/owner/hostels', { params });
  },

  async getHostelById(id) {
    return apiClient.get(`/owner/hostels/${encodeURIComponent(id)}`);
  },

  async createHostel(payload) {
    // Strip any server-controlled ownership or approval fields before sending.
    const { ownerId, owner_id, status, approvalStatus, ...safePayload } = payload || {};
    return apiClient.post('/owner/hostels', safePayload);
  },

  async updateHostel(id, payload) {
    const { ownerId, owner_id, status, approvalStatus, ...safePayload } = payload || {};
    return apiClient.put(`/owner/hostels/${encodeURIComponent(id)}`, safePayload);
  },

  async submitHostel(id) {
    return apiClient.post(`/owner/hostels/${encodeURIComponent(id)}/submit`);
  },

  async toggleHostelActive(id, isActive) {
    return apiClient.patch(`/owner/hostels/${encodeURIComponent(id)}/active`, {
      isActive: Boolean(isActive),
    });
  },

  async uploadHostelPhoto(hostelId, formData) {
    return apiClient.post(`/owner/hostels/${encodeURIComponent(hostelId)}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async deleteHostelPhoto(hostelId, photoId) {
    return apiClient.delete(
      `/owner/hostels/${encodeURIComponent(hostelId)}/photos/${encodeURIComponent(photoId)}`
    );
  },

  async getFacilities() {
    return apiClient.get('/facilities');
  },

  async getUniversities() {
    return apiClient.get('/universities');
  },

  async getRooms(hostelId) {
    return apiClient.get(`/owner/hostels/${encodeURIComponent(hostelId)}/rooms`);
  },

  async createRoom(hostelId, payload) {
    const { ownerId, owner_id, ...safePayload } = payload || {};
    return apiClient.post(`/owner/hostels/${encodeURIComponent(hostelId)}/rooms`, safePayload);
  },

  async updateRoom(roomId, payload) {
    const { ownerId, owner_id, ...safePayload } = payload || {};
    return apiClient.put(`/owner/rooms/${encodeURIComponent(roomId)}`, safePayload);
  },

  async updateRoomAvailability(roomId, { availableBeds, isAvailable, note }) {
    return apiClient.patch(`/owner/rooms/${encodeURIComponent(roomId)}/availability`, {
      availableBeds: Number(availableBeds),
      isAvailable: Boolean(isAvailable),
      note: note ? String(note).trim() : undefined,
    });
  },

  async getAvailabilityHistory(hostelId) {
    return apiClient.get(`/owner/hostels/${encodeURIComponent(hostelId)}/availability-history`);
  },

  async getInquiries(params = {}) {
    return apiClient.get('/owner/inquiries', { params });
  },

  async updateInquiry(id, { status, responseMessage }) {
    return apiClient.patch(`/owner/inquiries/${encodeURIComponent(id)}`, {
      status,
      responseMessage: responseMessage ? String(responseMessage).trim() : undefined,
    });
  },

  async getVisits(params = {}) {
    return apiClient.get('/owner/visits', { params });
  },

  async updateVisit(id, { status, proposedDate, proposedTime, responseNote }) {
    return apiClient.patch(`/owner/visits/${encodeURIComponent(id)}`, {
      status,
      proposedDate: proposedDate || undefined,
      proposedTime: proposedTime || undefined,
      responseNote: responseNote ? String(responseNote).trim() : undefined,
    });
  },

  async getConversations() {
    return apiClient.get('/owner/conversations');
  },

  async getConversationMessages(conversationId) {
    return apiClient.get(`/owner/conversations/${encodeURIComponent(conversationId)}/messages`);
  },

  async sendMessage(conversationId, body) {
    return apiClient.post(`/owner/conversations/${encodeURIComponent(conversationId)}/messages`, {
      body: String(body).trim(),
    });
  },
};

export default ownerService;
