"use server";

import { signIn, signOut } from "@/auth";
import {
  normalizePhoneNumber,
  requestPhoneVerification
} from "@/lib/phone-auth-store";
import { redirect } from "next/navigation";

export type PhoneSignInState = {
  step: "phone" | "verify";
  phone?: string;
  name?: string;
  message?: string;
  error?: string;
  localOtp?: string;
  expiresAt?: string;
};

export async function requestPhoneOtp(
  _state: PhoneSignInState,
  formData: FormData
): Promise<PhoneSignInState> {
  const phone = normalizePhoneNumber(formData.get("phone"));
  const name = String(formData.get("name") ?? "").trim();

  if (!phone) {
    return {
      step: "phone",
      name,
      error: "Enter a valid mobile number with 10 to 15 digits."
    };
  }

  let verification: Awaited<ReturnType<typeof requestPhoneVerification>>;

  try {
    verification = await requestPhoneVerification(phone);
  } catch (error) {
    return {
      step: "phone",
      phone,
      name,
      error:
        error instanceof Error
          ? error.message
          : "Could not send the OTP. Please try again."
    };
  }

  if (!verification) {
    return {
      step: "phone",
      name,
      error: "Could not create an OTP for that mobile number."
    };
  }

  return {
    step: "verify",
    phone: verification.phone,
    name,
    message:
      verification.status === "local"
        ? `Local OTP generated for ${verification.phone}.`
        : `OTP sent to ${verification.phone}.`,
    localOtp: verification.localOtp,
    expiresAt: verification.expiresAt
  };
}

export async function verifyPhoneOtpSignIn(
  state: PhoneSignInState,
  formData: FormData
): Promise<PhoneSignInState> {
  const phone = normalizePhoneNumber(formData.get("phone") ?? state.phone ?? "");
  const name = String(formData.get("name") ?? state.name ?? "").trim();
  const otp = String(formData.get("otp") ?? "").trim();

  if (!phone || !/^\d{6}$/.test(otp.replace(/\D/g, ""))) {
    return {
      step: "verify",
      phone: phone ?? state.phone,
      name,
      error: "Enter the 6-digit OTP."
    };
  }

  let redirectUrl = "";

  try {
    redirectUrl = await signIn("phone-otp", {
      phone,
      otp,
      name,
      redirect: false,
      redirectTo: "/"
    });
  } catch {
    return {
      step: "verify",
      phone,
      name,
      error: "The OTP was incorrect or expired. Request a new code and try again."
    };
  }

  if (redirectUrl.includes("error=")) {
    return {
      step: "verify",
      phone,
      name,
      error: "The OTP was incorrect or expired. Request a new code and try again."
    };
  }

  redirect("/");
}

export async function signOutCurrentUser() {
  await signOut({ redirectTo: "/" });
}
