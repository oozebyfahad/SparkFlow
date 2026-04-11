/**
 * SparkFlow API client
 * Change API_BASE to your deployed backend URL before going to production.
 */
const API_BASE = window.SPARKFLOW_API_URL || 'http://localhost:3001/api';

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('sf_access_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg =
      data.errors?.[0]?.msg ||
      data.error ||
      `Request failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: res.status, data });
  }
  return data;
}

// ─── Auth ──────────────────────────────────────────────────────────────────
const Auth = {
  async login(email, password) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('sf_access_token', data.access_token);
    localStorage.setItem('sf_refresh_token', data.refresh_token);
    localStorage.setItem('sf_user', JSON.stringify(data.user));
    return data;
  },

  async logout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('sf_access_token');
    localStorage.removeItem('sf_refresh_token');
    localStorage.removeItem('sf_user');
  },

  async forgotPassword(email) {
    return apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  currentUser() {
    try { return JSON.parse(localStorage.getItem('sf_user')); }
    catch { return null; }
  },

  isLoggedIn() {
    return !!localStorage.getItem('sf_access_token');
  },
};

// ─── Contact ───────────────────────────────────────────────────────────────
async function submitContact(payload) {
  return apiFetch('/contact', { method: 'POST', body: JSON.stringify(payload) });
}

// ─── Newsletter ────────────────────────────────────────────────────────────
async function subscribeNewsletter(email) {
  return apiFetch('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email }) });
}

// ─── Dashboard ─────────────────────────────────────────────────────────────
async function fetchDashboardSummary() {
  return apiFetch('/dashboard/summary');
}
