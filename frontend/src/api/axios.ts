import { AxiosError, create, type AxiosRequestConfig } from "axios";

const BASE_URL = "http://localhost:8000";

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

export const api = create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status ?? error.status;
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const url = originalRequest?.url ?? "";
    const isAuthEndpoint =
      url.includes("/revoke-access-token") ||
      url.includes("/login") ||
      url.includes("/signup");

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        await api.get("/revoke-access-token");
        return api.request(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
