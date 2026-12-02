import { apiClient } from './client.js';

export const systemApi = {
  apiInfo: () => apiClient.get('/'),
  health: () => apiClient.get('/health'),
};

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout'),
  verifyEmail: (token) => apiClient.post('/auth/verify-email', { token }),
  resendVerification: (email) => apiClient.post('/auth/resend-verification', { email }),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload),
  me: () => apiClient.get('/auth/me'),
};

export const slugApi = {
  check: (slug) => apiClient.get('/slug/check', { query: { slug } }),
};

export const profileApi = {
  getProfile: () => apiClient.get('/me/profile'),
  updateProfile: (payload) => apiClient.put('/me/profile', payload),
  listServices: () => apiClient.get('/me/services'),
  createService: (payload) => apiClient.post('/me/services', payload),
  updateService: (id, payload) => apiClient.put(`/me/services/${id}`, payload),
  deleteService: (id) => apiClient.delete(`/me/services/${id}`),
  reorderServices: (serviceIds) => apiClient.put('/me/services/reorder', { serviceIds }),
};

export const statusApi = {
  listMine: () => apiClient.get('/me/statuses'),
  create: (formData) => apiClient.post('/statuses', formData),
  remove: (id) => apiClient.delete(`/statuses/${id}`),
  generateBranded: (id) => apiClient.post(`/statuses/${id}/branded`),
};

export const publicApi = {
  getProfile: (slug) => apiClient.get(`/public/${encodeURIComponent(slug)}`),
  getStatus: (slug, statusId) =>
    apiClient.get(`/public/${encodeURIComponent(slug)}/statuses/${encodeURIComponent(statusId)}`),
};

export const adminApi = {
  getStats: () => apiClient.get('/admin/stats'),
  listUsers: (params) => apiClient.get('/admin/users', { query: params }),
  getUser: (id) => apiClient.get(`/admin/users/${id}`),
  suspendUser: (id, reason) => apiClient.post(`/admin/users/${id}/suspend`, { reason }),
  unsuspendUser: (id, note) => apiClient.post(`/admin/users/${id}/unsuspend`, { note }),
  deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
  deleteStatus: (id, note) => apiClient.delete(`/admin/statuses/${id}`, { body: { note } }),
  resetSlug: (id, slug, note) => apiClient.put(`/admin/users/${id}/slug`, { slug, note }),
  listActions: (params) => apiClient.get('/admin/actions', { query: params }),
};
