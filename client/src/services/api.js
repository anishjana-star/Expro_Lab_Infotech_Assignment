import axios from 'axios';

const TOKEN_STORAGE_KEY = 'srp_auth_token';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((res) => res.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((res) => res.data),
  me: () => apiClient.get('/auth/me').then((res) => res.data),
};

export const requestsApi = {
  getStats: () => apiClient.get('/requests/stats').then((res) => res.data),
  list: (params) => apiClient.get('/requests', { params }).then((res) => res.data),
  getById: (id) => apiClient.get(`/requests/${id}`).then((res) => res.data),
  create: (payload) => apiClient.post('/requests', payload).then((res) => res.data),
  update: (id, payload) => apiClient.put(`/requests/${id}`, payload).then((res) => res.data),
  assign: (id, payload) =>
    apiClient.patch(`/requests/${id}/assign`, payload).then((res) => res.data),
  updateStatus: (id, payload) =>
    apiClient.patch(`/requests/${id}/status`, payload).then((res) => res.data),
  remove: (id) => apiClient.delete(`/requests/${id}`).then((res) => res.data),
};

export const staffApi = {
  list: (params) => apiClient.get('/staff', { params }).then((res) => res.data),
  create: (payload) => apiClient.post('/staff', payload).then((res) => res.data),
  update: (id, payload) => apiClient.patch(`/staff/${id}`, payload).then((res) => res.data),
};
