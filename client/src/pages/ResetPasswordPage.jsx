import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resetPassword } from "../api/authApi.js";
import { Alert } from "../components/Alert.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { FormField } from "../components/FormField.jsx";
import { LoadingButton } from "../components/LoadingButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function ResetPasswordPage() {
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { token } = useParams();
  const { completeSession } = useAuth();
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const data = await resetPassword(token, form);
      completeSession(data.token, data.user);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset password"
      subtitle="Set a new password for your verified account."
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Alert type="error">{error}</Alert>
        <FormField
          label="New password"
          name="password"
          type="password"
          value={form.password}
          onChange={updateField}
          autoComplete="new-password"
        />
        <FormField
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={updateField}
          autoComplete="new-password"
        />
        <LoadingButton loading={loading} type="submit">
          Reset password
        </LoadingButton>
        <Link to="/login" className="text-center text-sm font-semibold text-teal-700">
          Back to sign in
        </Link>
      </form>
    </AuthShell>
  );
}
