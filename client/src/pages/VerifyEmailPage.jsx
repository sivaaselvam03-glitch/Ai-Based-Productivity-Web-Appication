import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert } from "../components/Alert.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export function VerifyEmailPage() {
  const { token } = useParams();
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        await verifyEmail(token);
        if (active) {
          navigate("/dashboard", { replace: true });
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, [navigate, token, verifyEmail]);

  return (
    <AuthShell
      title="Verifying email"
      subtitle="We are confirming your email verification link."
    >
      {error ? (
        <div className="grid gap-4">
          <Alert type="error">{error}</Alert>
          <Link
            to="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Verifying account
        </div>
      )}
    </AuthShell>
  );
}
