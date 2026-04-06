import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const api = axios.create({ baseURL: BASE_URL });

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refresh_token = localStorage.getItem('refresh_token');
      if (refresh_token) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token });
          const tokens = data.data;
          localStorage.setItem('access_token', tokens.access_token);
          localStorage.setItem('refresh_token', tokens.refresh_token);
          error.config.headers.Authorization = `Bearer ${tokens.access_token}`;
          return axios(error.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: (refresh_token: string) => api.post('/auth/logout', { refresh_token }),
};

// ─── Organizations ───────────────────────────
export const orgApi = {
  create: (name: string) => api.post('/organizations', { name }),
  getAll: () => api.get('/organizations'),
  getOne: (id: string) => api.get(`/organizations/${id}`),
  getMembers: (id: string) => api.get(`/organizations/${id}/members`),
};

// ─── Contacts ────────────────────────────────
export const contactApi = {
  create: (orgId: string, data: object) => api.post(`/organizations/${orgId}/contacts`, data),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/contacts`),
  update: (orgId: string, id: string, data: object) =>
    api.put(`/organizations/${orgId}/contacts/${id}`, data),
  remove: (orgId: string, id: string) => api.delete(`/organizations/${orgId}/contacts/${id}`),
};

// ─── Tags ────────────────────────────────────
export const tagApi = {
  create: (orgId: string, name: string) => api.post(`/organizations/${orgId}/tags`, { name }),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/tags`),
};

// ─── Conversations ───────────────────────────
export const convApi = {
  create: (orgId: string, contact_id: string) =>
    api.post(`/organizations/${orgId}/conversations`, { contact_id }),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/conversations`),
  close: (orgId: string, id: string) =>
    api.patch(`/organizations/${orgId}/conversations/${id}/close`),
};

// ─── Messages ────────────────────────────────
export const msgApi = {
  send: (convId: string, content: string, sender_type = 'user') =>
    api.post(`/conversations/${convId}/messages`, { content, sender_type }),
  getAll: (convId: string) => api.get(`/conversations/${convId}/messages`),
};

// ─── Products ────────────────────────────────
export const productApi = {
  create: (orgId: string, data: object) => api.post(`/organizations/${orgId}/products`, data),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/products`),
  update: (orgId: string, id: string, data: object) =>
    api.put(`/organizations/${orgId}/products/${id}`, data),
  remove: (orgId: string, id: string) => api.delete(`/organizations/${orgId}/products/${id}`),
  indexAI: (orgId: string, data: object) => api.post(`/organizations/${orgId}/ai/index`, data),
  importFile: (orgId: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/organizations/${orgId}/products/import`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ─── AI Chat ─────────────────────────────────
export const aiApi = {
  chat: (orgId: string, message: string) =>
    api.post(`/organizations/${orgId}/ai/chat`, { message }),
};

// ─── Bot ─────────────────────────────────────
export const botApi = {
  create: (orgId: string, data: object) => api.post(`/organizations/${orgId}/bots`, data),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/bots`),
  update: (orgId: string, id: string, data: object) =>
    api.put(`/organizations/${orgId}/bots/${id}`, data),
  remove: (orgId: string, id: string) => api.delete(`/organizations/${orgId}/bots/${id}`),
};

// ─── Automation ──────────────────────────────
export const automationApi = {
  create: (orgId: string, data: object) => api.post(`/organizations/${orgId}/automations`, data),
  getAll: (orgId: string) => api.get(`/organizations/${orgId}/automations`),
  remove: (orgId: string, id: string) => api.delete(`/organizations/${orgId}/automations/${id}`),
};
