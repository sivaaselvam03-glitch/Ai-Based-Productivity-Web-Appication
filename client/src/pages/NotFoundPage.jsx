import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 text-center">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
          404
        </p>
        <h1 className="mt-3 text-4xl font-semibold">Page not found</h1>
        <p className="mt-3 text-neutral-500">
          The page you are looking for does not exist.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
