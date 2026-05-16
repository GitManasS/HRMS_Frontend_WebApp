import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "./config";

const TOKEN_KEY = "token";
const REFRESH_KEY = "refreshToken";
const ROLE_KEY = "role";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}
export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_KEY);
}
export function setTokens({ token, refreshToken }) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) sessionStorage.setItem(REFRESH_KEY, refreshToken);
}
export function setRole(role) {
  if (role) sessionStorage.setItem(ROLE_KEY, role);
}
export function getRole() {
  return sessionStorage.getItem(ROLE_KEY);
}
export function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(ROLE_KEY);
  sessionStorage.removeItem("employeeid");
  sessionStorage.removeItem("name");
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");
  refreshPromise = axios
    .post(`${API_BASE_URL}/api/auth/refresh`, { refreshToken })
    .then((res) => {
      const newToken = res.data.token;
      if (newToken) sessionStorage.setItem(TOKEN_KEY, newToken);
      return newToken;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (status === 401 && code === "TOKEN_EXPIRED" && !original._retry) {
      original._retry = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        }
      } catch (_) {
        // fall through to logout
      }
    }

    if (status === 401) {
      clearAuth();
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/") {
        toast.error("Session expired. Please log in again.");
        window.location.href = `/login?redirect=${encodeURIComponent(path)}`;
      }
      return Promise.reject(error);
    }

    if (status === 403) {
      toast.error(error.response?.data?.message || "You don't have permission to do that.");
    } else if (status >= 500) {
      toast.error("Server error. Please try again later.");
    } else if (status === 429) {
      toast.warn(error.response?.data?.message || "Too many requests. Slow down.");
    } else if (error.response?.data?.message && status >= 400) {
      // Let caller decide — don't auto-toast 4xx validation
    } else if (!error.response) {
      toast.error("Network error. Check your connection.");
    }

    return Promise.reject(error);
  }
);

export const apiGet = (url, config) => api.get(url, config).then((r) => r.data);
export const apiPost = (url, data, config) => api.post(url, data, config).then((r) => r.data);
export const apiPut = (url, data, config) => api.put(url, data, config).then((r) => r.data);
export const apiPatch = (url, data, config) => api.patch(url, data, config).then((r) => r.data);
export const apiDelete = (url, config) => api.delete(url, config).then((r) => r.data);

export default api;
