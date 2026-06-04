import { http } from "./http.js";

export async function registerUser(payload) {
  const { data } = await http.post("/auth/register", payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await http.post("/auth/login", payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await http.get("/auth/me");
  return data;
}

export async function verifyEmailToken(token) {
  const { data } = await http.get(`/auth/verify-email/${token}`);
  return data;
}

export async function requestPasswordReset(payload) {
  const { data } = await http.post("/auth/forgot-password", payload);
  return data;
}

export async function resetPassword(token, payload) {
  const { data } = await http.post(`/auth/reset-password/${token}`, payload);
  return data;
}

export async function logoutUser() {
  const { data } = await http.post("/auth/logout");
  return data;
}
