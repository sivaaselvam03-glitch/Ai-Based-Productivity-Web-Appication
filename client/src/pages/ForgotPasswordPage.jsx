import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api/authApi.js";
import { Alert } from "../components/Alert.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { FormField } from "../components/FormField.jsx";
import { LoadingButton } from "../components/LoadingButton.jsx";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = await requestPasswordReset({ email });
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email and we will send a secure reset link."
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Alert type="error">{error}</Alert>
        <Alert>{message}</Alert>
        <FormField
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <LoadingButton loading={loading} type="submit">
          Send reset link
        </LoadingButton>
        <Link to="/login" className="text-center text-sm font-semibold text-teal-700">
          Back to sign in
        </Link>
      </form>
    </AuthShell>
  );
}
