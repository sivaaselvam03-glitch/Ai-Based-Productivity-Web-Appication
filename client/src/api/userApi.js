import { http } from "./http.js";

export async function updateProfile(payload) {
  const { data } = await http.patch("/users/profile", payload);
  return data;
}

export async function uploadProfileImage(file) {
  const formData = new FormData();
  formData.append("profileImage", file);

  const { data } = await http.patch("/users/profile/photo", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
  return data;
}

export async function deleteMyAccount() {
  const { data } = await http.delete("/users/profile");
  return data;
}

export async function getAdminUsers(params) {
  const { data } = await http.get("/admin/users", { params });
  return data;
}

export async function updateAdminUserRole(id, role) {
  const { data } = await http.patch(`/admin/users/${id}/role`, { role });
  return data;
}

export async function deleteAdminUser(id) {
  const { data } = await http.delete(`/admin/users/${id}`);
  return data;
}
