"use client";

import { useActionState, useEffect } from "react";
import {
  Brain,
  CalendarDays,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Smartphone,
  TrendingUp
} from "lucide-react";
import {
  requestPhoneOtp,
  verifyPhoneOtpSignIn
} from "@/app/actions/auth";
import type { PhoneSignInState } from "@/app/actions/auth";

type SignInScreenProps = {
  error?: string;
};

const authErrorMessages: Record<string, string> = {
  AccessDenied: "Access was not granted to this workspace.",
  Configuration: "Mobile sign-in is not configured correctly yet.",
  OAuthAccountNotLinked:
    "This email is already connected to another sign-in method.",
  OAuthCallback: "Sign-in could not be completed. Please try again.",
  OAuthSignin: "Sign-in could not be started. Please try again."
};

const initialPhoneState: PhoneSignInState = {
  step: "phone"
};

export function SignInScreen({ error }: SignInScreenProps) {
  const errorMessage = error
    ? authErrorMessages[error] ?? "Sign-in could not be completed. Please try again."
    : null;
  const [phoneState, requestOtpAction, requestOtpPending] = useActionState(
    requestPhoneOtp,
    initialPhoneState
  );
  const [verifyState, verifyOtpAction, verifyOtpPending] = useActionState(
    verifyPhoneOtpSignIn,
    initialPhoneState
  );
  const showOtpStep = phoneState.step === "verify";
  const phoneError = verifyState.error ?? phoneState.error;

  useEffect(() => {
    window.localStorage.removeItem("ai-productivity-workspace:demo@example.com");
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.16),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.12),_transparent_28%),linear-gradient(180deg,#f7f8fb_0%,#eef7f6_100%)] px-4 py-8 text-ink sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-white/70 px-3 py-2 text-sm font-semibold text-teal-800 shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4" />
            AI Productivity OS
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            Plan clearly. Execute consistently.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-neutral-600 sm:text-lg">
            Turn goals into practical schedules, track deep work, and keep your
            productivity workspace connected to one secure account.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["AI planning", "Shape goals into a focused plan.", Brain],
              ["Smart schedule", "Keep daily work visible.", CalendarDays],
              ["Useful insights", "Learn from your focus rhythm.", TrendingUp]
            ].map(([title, detail, Icon]) => {
              const FeatureIcon = Icon as typeof Brain;
              return (
                <div
                  key={title as string}
                  className="rounded-lg border border-white/80 bg-white/65 p-4 shadow-sm backdrop-blur"
                >
                  <FeatureIcon className="h-5 w-5 text-teal-700" />
                  <p className="mt-3 text-sm font-semibold">{title as string}</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    {detail as string}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="w-full max-w-md justify-self-center rounded-lg border border-neutral-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-teal-600 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
            Welcome
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            Sign in to your productivity workspace
          </h2>
          <p className="mt-3 text-sm leading-6 text-neutral-500">
            Use your mobile number to keep your workspace connected on this
            device.
          </p>

          {(errorMessage || phoneError) && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
            >
              {phoneError ?? errorMessage}
            </p>
          )}

          <form
            key={`${phoneState.step}-${phoneState.phone ?? "new"}`}
            action={requestOtpAction}
            className="mt-6 grid gap-3"
          >
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-neutral-700">
                Full name
              </span>
              <input
                name="name"
                defaultValue={phoneState.name}
                autoComplete="name"
                placeholder="Example: Aarav Sharma"
                className="h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-teal-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-neutral-700">
                Mobile number
              </span>
              <div className="flex h-11 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 transition focus-within:border-teal-500">
                <Smartphone className="h-4 w-4 text-neutral-400" />
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  defaultValue={phoneState.phone}
                  autoComplete="tel"
                  placeholder="9876543210"
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-neutral-900 outline-none"
                />
              </div>
            </label>
            <button
              type="submit"
              disabled={requestOtpPending}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-wait disabled:bg-teal-500"
            >
              <KeyRound className="h-5 w-5" />
              {showOtpStep ? "Resend OTP" : "Send OTP"}
            </button>
          </form>

          {showOtpStep && (
            <form action={verifyOtpAction} className="mt-3 grid gap-3">
              <input type="hidden" name="phone" value={phoneState.phone} />
              <input type="hidden" name="name" value={phoneState.name ?? ""} />
              {phoneState.message && (
                <p
                  role="status"
                  className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2.5 text-sm text-teal-800"
                >
                  {phoneState.message}
                </p>
              )}
              {phoneState.localOtp && (
                <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-700">
                  Local OTP:{" "}
                  <span className="font-mono font-semibold">
                    {phoneState.localOtp}
                  </span>
                </p>
              )}
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-neutral-700">
                  OTP
                </span>
                <input
                  name="otp"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit code"
                  className="h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-teal-500"
                />
              </label>
              <button
                type="submit"
                disabled={verifyOtpPending}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-wait disabled:bg-neutral-700"
              >
                Verify OTP
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs leading-5 text-neutral-400">
            Mobile users and workspace data are saved locally on this device for
            this project.
          </p>
        </section>
      </div>
    </main>
  );
}
