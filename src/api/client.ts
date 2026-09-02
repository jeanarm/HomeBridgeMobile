import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

// In dev, follow the host the JS bundle was loaded from (Metro), so the API
// keeps working when the Mac changes networks. Production uses the env URL.
function resolveBaseUrl(): string {
  if (__DEV__) {
    const host = Constants.expoConfig?.hostUri?.split(":")[0];
    if (host) return `http://${host}:8000`;
  }
  return process.env.EXPO_PUBLIC_API_URL!;
}

const BASE_URL = resolveBaseUrl();

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

/* ── Token refresh with mutex ─────────────────────────────── */

let refreshPromise: Promise<string | null> | null = null;

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _netRetries?: number;
}

/* ── Retry with backoff for transient failures (GET only) ── */

const MAX_NET_RETRIES = 2;
const RETRYABLE_STATUS = [502, 503, 504];

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

function isTransient(err: AxiosError): boolean {
  if (!err.response) return true; // network error / timeout
  return RETRYABLE_STATUS.includes(err.response.status);
}

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await SecureStore.getItemAsync("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err: AxiosError) => {
    const { response, config } = err;

    // Retry idempotent GETs on network errors and gateway failures
    if (config && (config.method ?? "get").toLowerCase() === "get" && isTransient(err)) {
      const rc = config as RetryConfig;
      const attempt = rc._netRetries ?? 0;
      if (attempt < MAX_NET_RETRIES) {
        rc._netRetries = attempt + 1;
        await sleep((attempt === 0 ? 500 : 1500) + Math.random() * 300);
        return api(rc);
      }
    }

    if (!response || !config) throw err;

    const retryConfig = config as RetryConfig;

    // Mark server errors so screens can show a friendly message
    if (response.status >= 500) {
      (err as any).isServerError = true;
    }

    // Handle 401 — token expired
    if (response.status === 401 && !retryConfig._retry) {
      retryConfig._retry = true;

      // Mutex: only one refresh at a time
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const refresh = await SecureStore.getItemAsync("refresh");
          if (!refresh) return null;
          try {
            const { data } = await axios.post(
              `${BASE_URL}/api/auth/refresh/`,
              { refresh },
              { timeout: 10000 },
            );
            if (!data?.access) return null;
            await SecureStore.setItemAsync("access", data.access);
            if (data.refresh) {
              await SecureStore.setItemAsync("refresh", data.refresh);
            }
            return data.access as string;
          } catch {
            // Refresh failed — clear tokens and redirect to login
            await SecureStore.deleteItemAsync("access");
            await SecureStore.deleteItemAsync("refresh");
            return null;
          }
        })().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (newToken) {
        retryConfig.headers.Authorization = `Bearer ${newToken}`;
        return api(retryConfig);
      }

      // No token — redirect to login
      try {
        const { router } = require("expo-router");
        router.replace("/");
      } catch {
        // Router not ready
      }
    }

    // Handle 429 — rate limited
    if (response.status === 429) {
      const retryAfter = response.headers?.["retry-after"];
      const error = new Error(
        retryAfter
          ? `Rate limited. Try again in ${retryAfter}s.`
          : "Too many requests. Please slow down.",
      );
      (error as any).status = 429;
      throw error;
    }

    throw err;
  },
);
