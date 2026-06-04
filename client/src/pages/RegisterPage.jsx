import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../api/authApi.js";
import { Alert } from "../components/Alert.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { FormField } from "../components/FormField.jsx";
import { LoadingButton } from "../components/LoadingButton.jsx";

const initialForm = {
  fullName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: ""
};

export function RegisterPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verificationUrl, setVerificationUrl] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setVerificationUrl("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser(form);
      setSuccess(data.message);
      setVerificationUrl(data.verificationUrl ?? "");
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Register a new user and verify the email before login."
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Alert type="error">{error}</Alert>
        <Alert>{success}</Alert>
        {verificationUrl && (
          <a
            href={verificationUrl}
            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700"
          >
            Open development verification link
          </a>
        )}
        <FormField
          label="Full name"
          name="fullName"
          value={form.fullName}
          onChange={updateField}
          autoComplete="name"
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={updateField}
          autoComplete="email"
        />
        <FormField
          label="Phone number"
          name="phoneNumber"
          type="tel"
          value={form.phoneNumber}
          onChange={updateField}
          placeholder="+919876543210"
          autoComplete="tel"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={updateField}
          autoComplete="new-password"
        />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={updateField}
          autoComplete="new-password"
        />
        <LoadingButton loading={loading} type="submit">
          Register
        </LoadingButton>
        <p className="text-center text-sm text-neutral-500">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-teal-700">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
