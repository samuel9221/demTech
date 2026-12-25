// Small API client. In development Vite proxies /api to the backend; in production set VITE_API_URL.
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status, fields } = {}) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export async function api(path, { method = 'GET', body, token, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    let json = null;
    try { json = await res.json(); } catch { /* non-JSON response */ }
    if (!res.ok || !json?.success) {
      throw new ApiError(json?.error || 'Something went wrong. Please try again.', { status: res.status, fields: json?.fields });
    }
    return json.data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.name === 'AbortError' ? 'The request took too long.' : 'Could not reach the server.', { status: 0 });
  } finally {
    clearTimeout(timer);
  }
}

// Multipart upload for images (admin only). Returns { url }.
export async function apiUpload(file, token) {
  const body = new FormData();
  body.append('image', file);
  let res;
  try {
    res = await fetch(`${BASE}/admin/upload`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
  } catch {
    throw new ApiError('Could not reach the server.', { status: 0 });
  }
  let json = null;
  try { json = await res.json(); } catch { /* ignore */ }
  if (!res.ok || !json?.success) throw new ApiError(json?.error || 'Upload failed.', { status: res.status });
  return json.data;
}
