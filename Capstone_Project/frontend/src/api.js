// In dev, call relative /api so Vite proxies to the gateway on :4000
// (no CORS / localhost mismatch). Override with VITE_API_URL if needed.
export const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'http://localhost:4000/api');

export function getToken() {
  return localStorage.getItem('library_token');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('library_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeAuth(token, user) {
  if (token) localStorage.setItem('library_token', token);
  if (user) localStorage.setItem('library_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('library_token');
  localStorage.removeItem('library_user');
}

/**
 * Calls the backend and unwraps { success, data, message }.
 * Throws an Error carrying the backend message on failure.
 */
export async function api(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  let body = options.body;
  if (body !== undefined && body !== null && typeof body !== 'string') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers, body });
  } catch {
    throw new Error(`Cannot reach the library server at ${API_BASE}. Is the backend running?`);
  }

  let payload = null;
  const text = await response.text();
  if (text) {
    try { payload = JSON.parse(text); } catch { payload = { message: text }; }
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message = payload?.message || payload?.error || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }
  if (payload && Object.prototype.hasOwnProperty.call(payload, 'data')) return payload.data;
  return payload;
}

export function qs(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined && value !== false) {
      search.set(key, String(value));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : '';
}

/** Normalise list endpoints that may return an array or a wrapped object. */
export function asArray(data, keys = []) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of [...keys, 'items', 'rows', 'results', 'books', 'users', 'issues', 'reservations', 'fines', 'categories', 'overdue', 'popular']) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
}
