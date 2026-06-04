import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../components/Alert.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { FormField } from "../components/FormField.jsx";
import { LoadingButton } from "../components/LoadingButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname ?? "/dashboard";

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your protected dashboard with your verified email account."
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Alert type="error">{error}</Alert>
        <FormField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={updateField}
          autoComplete="email"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={updateField}
          autoComplete="current-password"
        />
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link to="/register" className="font-semibold text-teal-700">
            Create account
          </Link>
          <Link to="/forgot-password" className="font-semibold text-neutral-600">
            Forgot password?
          </Link>
        </div>
        <LoadingButton loading={loading} type="submit">
          Sign in
        </LoadingButton>
      </form>
    </AuthShell>
  );
}
