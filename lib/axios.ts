import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ── Response interceptor: retry on CSRF mismatch ──
// After migrate:fresh the browser may still carry stale cookies.
// If a 419 is returned, refresh the XSRF-TOKEN and retry once.

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

api.interceptors.response.use(undefined, async (error) => {
  const config = error.config as RetryableConfig | undefined;

  if (config && !config._retried && error.response?.status === 419) {
    config._retried = true;
    await api.get("/sanctum/csrf-cookie");
    return api(config);
  }

  return Promise.reject(error);
});

export default api;
