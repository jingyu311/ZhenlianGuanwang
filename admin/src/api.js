const API_BASE = import.meta.env.VITE_API_BASE || '';

function getToken() {
  return localStorage.getItem('gzhdy_token');
}

export { getToken };

export function setAuth(token, user) {
  localStorage.setItem('gzhdy_token', token);
  localStorage.setItem('gzhdy_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('gzhdy_token');
  localStorage.removeItem('gzhdy_user');
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('gzhdy_user') || 'null');
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || '请求失败');
  return data;
}

export const api = {
  login: (username, password) =>
    request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getConfig: () => request('/api/admin/training/config'),
  saveConfig: (config) =>
    request('/api/admin/training/config', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    }),
  getSiteConfig: () => request('/api/admin/site/config'),
  saveSiteConfig: (config) =>
    request('/api/admin/site/config', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    }),
  getTrainingConfig: () => request('/api/admin/training/config'),
  saveTrainingConfig: (config) =>
    request('/api/admin/training/config', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    }),
  getStats: (days = 30) => request(`/api/admin/stats?days=${days}`),
  getPaymentConfig: () => request('/api/admin/payment/config'),
  savePaymentConfig: (config) =>
    request('/api/admin/payment/config', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    }),
  getSignups: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/admin/signups?${q}`);
  },
  getUsers: () => request('/api/admin/users'),
  createUser: (body) =>
    request('/api/admin/users', { method: 'POST', body: JSON.stringify(body) }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
};
