import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
export const ASSET_URL = import.meta.env.VITE_ASSET_URL ?? "http://localhost:5000";
export const TOKEN_KEY = "user-management-token";

export const http = axios.create({
  baseURL: API_URL,
  timeout: 15000
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ??
      error.response?.data?.errors?.[0]?.message ??
      "Something went wrong. Please try again.";

    return Promise.reject({
      ...error,
      message,
      status: error.response?.status
    });
  }
);

export function getAssetUrl(path) {
  if (!path) {
    return "";
  }

  return path.startsWith("http") ? path : `${ASSET_URL}${path}`;
}
