import { ShieldCheck } from "lucide-react";

export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_460px]">
        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-800 shadow-sm">
            <ShieldCheck className="h-4 w-4" />
            Secure User Hub
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            Manage accounts with clarity and control.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-neutral-600 sm:text-lg">
            Register users, verify emails, protect dashboards, update profiles,
            and keep admin user management in one focused workspace.
          </p>
        </section>

        <section className="w-full rounded-lg border border-neutral-200 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </main>
  );
}
