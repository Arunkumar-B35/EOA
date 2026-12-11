import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('onboardai_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('onboardai_token');
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.patch('/auth/profile', payload).then((r) => r.data),
};

export const dashboardApi = {
  admin: () => api.get('/dashboard/admin').then((r) => r.data),
  analytics: () => api.get('/dashboard/analytics').then((r) => r.data),
  employee: () => api.get('/dashboard/employee').then((r) => r.data),
};

export const employeeApi = {
  list: (params) => api.get('/employees', { params }).then((r) => r.data),
  get: (id) => api.get(`/employees/${id}`).then((r) => r.data),
  create: (payload) => api.post('/employees', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/employees/${id}`, payload).then((r) => r.data),
  remove: (id, mode = 'delete') =>
    api.delete(`/employees/${id}`, { params: { mode } }).then((r) => r.data),
};

export const taskApi = {
  list: (params) => api.get('/tasks', { params }).then((r) => r.data),
  get: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (payload) => api.post('/tasks', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data),
  updateStatus: (id, payload) => api.patch(`/tasks/${id}/status`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
};

export const templateApi = {
  list: () => api.get('/templates').then((r) => r.data),
  create: (payload) => api.post('/templates', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/templates/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/templates/${id}`).then((r) => r.data),
  apply: (id, payload) => api.post(`/templates/${id}/apply`, payload).then((r) => r.data),
};

export const resourceApi = {
  list: (params) => api.get('/resources', { params }).then((r) => r.data),
  get: (id) => api.get(`/resources/${id}`).then((r) => r.data),
  upload: (formData) =>
    api
      .post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  downloadBlob: (id) => api.get(`/resources/${id}/download`, { responseType: 'blob' }),
  remove: (id) => api.delete(`/resources/${id}`).then((r) => r.data),
};

export const aiApi = {
  health: () => api.get('/ai/health').then((r) => r.data),
  ask: (question) => api.post('/ai/ask', { question }).then((r) => r.data),
  ingestFaq: (force = false) => api.post('/ai/ingest-faq', { force }).then((r) => r.data),
  chat: (question) => api.post('/ai/chat', { question }).then((r) => r.data),
  history: () => api.get('/ai/chat/history').then((r) => r.data),
  clearHistory: () => api.delete('/ai/chat/history').then((r) => r.data),
  listDocuments: () => api.get('/ai/documents').then((r) => r.data),
  uploadDocument: (formData) =>
    api
      .post('/ai/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      })
      .then((r) => r.data),
  deleteDocument: (id) => api.delete(`/ai/documents/${id}`).then((r) => r.data),
};

export const notificationApi = {
  list: () => api.get('/notifications').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export default api;

