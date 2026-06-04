import {
  CheckCircle2,
  Clock3,
  ShieldCheck,
  UserRound,
  Users
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Metric({ label, value, icon: Icon, tone }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-neutral-500">{label}</p>
        <div className={`grid h-10 w-10 place-items-center rounded-lg ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl">
      <section className="flex flex-col justify-between gap-4 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-700">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            Your account is protected by JWT authentication, verified email, and
            role-aware API access.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white"
        >
          <UserRound className="h-4 w-4" />
          Update profile
        </Link>
      </section>

      <section className="mt-5 grid gap-4 md:grid-cols-3">
        <Metric
          label="Role"
          value={user?.role}
          icon={ShieldCheck}
          tone="bg-teal-50 text-teal-700"
        />
        <Metric
          label="Email status"
          value={user?.isEmailVerified ? "Verified" : "Pending"}
          icon={CheckCircle2}
          tone="bg-blue-50 text-blue-700"
        />
        <Metric
          label="Member since"
          value={new Date(user?.createdAt).toLocaleDateString()}
          icon={Clock3}
          tone="bg-amber-50 text-amber-700"
        />
      </section>

      {user?.role === "admin" && (
        <section className="mt-5 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold">Admin controls</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Search users, paginate accounts, and manage roles from the admin
                workspace.
              </p>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 text-sm font-semibold text-neutral-700"
            >
              <Users className="h-4 w-4" />
              Manage users
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
