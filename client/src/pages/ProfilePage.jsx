import { Camera, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  deleteMyAccount,
  updateProfile,
  uploadProfileImage
} from "../api/userApi.js";
import { getAssetUrl } from "../api/http.js";
import { Alert } from "../components/Alert.jsx";
import { FormField } from "../components/FormField.jsx";
import { LoadingButton } from "../components/LoadingButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function ProfilePage() {
  const { logout, updateCurrentUser, user } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    phoneNumber: user?.phoneNumber ?? ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const data = await updateProfile(form);
      updateCurrentUser(data.user);
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setMessage("");
    setUploading(true);

    try {
      const data = await uploadProfileImage(file);
      updateCurrentUser(data.user);
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Delete your account permanently? This cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await deleteMyAccount();
      await logout();
      navigate("/register", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[320px_1fr]">
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="grid justify-items-center gap-4">
          <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-lg bg-neutral-100 text-neutral-500">
            {user?.profileImage ? (
              <img
                src={getAssetUrl(user.profileImage)}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-10 w-10" />
            )}
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-semibold">{user?.fullName}</h1>
            <p className="mt-1 text-sm text-neutral-500">{user?.email}</p>
          </div>
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50">
            <Camera className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageChange}
              disabled={uploading}
            />
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-700">
            Profile
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Update account details</h2>
        </div>

        <form onSubmit={handleProfileSubmit} className="mt-5 grid gap-4">
          <Alert type="error">{error}</Alert>
          <Alert>{message}</Alert>
          <FormField
            label="Full name"
            name="fullName"
            value={form.fullName}
            onChange={updateField}
            autoComplete="name"
          />
          <FormField
            label="Phone number"
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={updateField}
            autoComplete="tel"
          />
          <div className="flex flex-wrap justify-between gap-3 border-t border-neutral-100 pt-5">
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete account
            </button>
            <LoadingButton loading={saving} type="submit">
              Save profile
            </LoadingButton>
          </div>
        </form>
      </section>
    </div>
  );
}
