const KEY = 'bd_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api';
const CACHE = new Map();

export const token = () => localStorage.getItem(KEY);
export const setToken = t => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));
export const clearCache = () => CACHE.clear();

export async function api(path, opts = {}) {
  const method = (opts.method || 'GET').toUpperCase();
  const useCache = method === 'GET' && opts.cacheTtl > 0;
  const cacheKey = `${token() ? 'u' : 'g'}:${path}`;

  if (useCache && CACHE.has(cacheKey)) {
    const hit = CACHE.get(cacheKey);
    if (Date.now() < hit.exp) return hit.data;
    CACHE.delete(cacheKey);
  }

  const res = await fetch(API_BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token() ? { Authorization: 'Bearer ' + token() } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');

  if (useCache) CACHE.set(cacheKey, { data, exp: Date.now() + opts.cacheTtl });
  return data;
}
