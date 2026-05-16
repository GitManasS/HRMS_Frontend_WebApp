/**
 * CRA production: set REACT_APP_API_URL in .env.production (Netlify env vars).
 * Local dev: leave unset — package.json "proxy" forwards /api to localhost:5555.
 */
const raw = (process.env.REACT_APP_API_URL || "").trim();

export const API_BASE_URL = raw.replace(/\/$/, "");

/** Prefix path with production API host; dev keeps relative /api (CRA proxy). */
export function apiUrl(path) {
  const p = path.startsWith("/") ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${p}` : p;
}

export function socketServerUrl() {
  return API_BASE_URL || undefined;
}
