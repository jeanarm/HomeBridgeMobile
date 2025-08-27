import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL!;
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 12000,
  headers: { "Content-Type": "application/json" },
});

let refreshPromise: Promise<string | null> | null = null;

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await SecureStore.getItemAsync("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err: AxiosError) => {
    const { response, config } = err;
    if (!response || !config) throw err;
    // @ts-expect-error
    if (response.status === 401 && !config._retry) {
      // @ts-expect-error
      config._retry = true;

      if (!refreshPromise) {
        refreshPromise = (async () => {
          const refresh = await SecureStore.getItemAsync("refresh");
          if (!refresh) return null;
          try {
            const { data } = await axios.post(`${BASE_URL}/api/auth/token/refresh/`, { refresh });
            await SecureStore.setItemAsync("access", data.access);
            return data.access as string;
          } catch {
            await SecureStore.deleteItemAsync("access");
            await SecureStore.deleteItemAsync("refresh");
            return null;
          } finally { setTimeout(() => (refreshPromise = null), 0); }
        })();
      }
      const newToken = await refreshPromise;
      if (newToken) { config.headers.Authorization = `Bearer ${newToken}`; return api(config); }
    }
    throw err;
  }
);