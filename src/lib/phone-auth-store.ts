import { createHash, randomInt, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const storePath = path.join(process.cwd(), "data", "auth-store.json");
const twilioBaseUrl = "https://verify.twilio.com/v2";
const defaultCountryCode =
  process.env.PHONE_AUTH_DEFAULT_COUNTRY_CODE?.trim() || "+91";
const testOtpCode = process.env.PHONE_AUTH_TEST_OTP ?? "123456";
const localOtpTtlMs = 10 * 60 * 1000;
const maxLocalOtpAttempts = 5;

export type PhoneAuthUser = {
  id: string;
  phone: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  lastSignInAt?: string;
};

type AuthStore = {
  users: PhoneAuthUser[];
  otps: Record<string, StoredOtp>;
};

type StoredOtp = {
  phone: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  createdAt: string;
};

export type VerificationRequest = {
  phone: string;
  status: string;
  localOtp?: string;
  expiresAt?: string;
};

const emptyStore: AuthStore = {
  users: [],
  otps: {}
};

function normalizedDefaultCountryCode() {
  const digits = defaultCountryCode.replace(/\D/g, "");
  return digits ? `+${digits}` : "+91";
}

export function normalizePhoneNumber(value: FormDataEntryValue | null | string) {
  const rawValue = String(value ?? "").trim();
  const digits = rawValue.replace(/\D/g, "");

  if (rawValue.startsWith("+") && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }

  if (digits.length === 10) {
    return `${normalizedDefaultCountryCode()}${digits}`;
  }

  if (digits.length >= 11 && digits.length <= 15) {
    return `+${digits}`;
  }

  if (digits.length < 10 || digits.length > 15) {
    return null;
  }

  return `+${digits}`;
}

export function normalizeOtp(value: FormDataEntryValue | null | string) {
  const code = String(value ?? "").replace(/\D/g, "");
  return code.length === 6 ? code : null;
}

function cleanName(value: FormDataEntryValue | null | string, phone: string) {
  const name = String(value ?? "").trim();
  return name || `Mobile User ${phone.slice(-4)}`;
}

function otpHash(phone: string, code: string) {
  return createHash("sha256")
    .update(`${process.env.AUTH_SECRET ?? "local-phone-auth"}:${phone}:${code}`)
    .digest("hex");
}

async function readStore(): Promise<AuthStore> {
  try {
    const rawStore = await fs.readFile(storePath, "utf8");
    const parsedStore = JSON.parse(rawStore) as Partial<AuthStore>;
    return {
      users: Array.isArray(parsedStore.users) ? parsedStore.users : [],
      otps:
        parsedStore.otps && typeof parsedStore.otps === "object"
          ? parsedStore.otps
          : {}
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (code === "ENOENT") {
      return { ...emptyStore };
    }

    throw error;
  }
}

async function writeStore(store: AuthStore) {
  await fs.mkdir(path.dirname(storePath), { recursive: true });
  await fs.writeFile(storePath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

function removeExpiredOtps(store: AuthStore) {
  const now = Date.now();

  for (const [phone, otp] of Object.entries(store.otps)) {
    if (new Date(otp.expiresAt).getTime() <= now) {
      delete store.otps[phone];
    }
  }
}

async function createLocalPhoneVerification(phone: string) {
  const store = await readStore();
  const code = String(randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + localOtpTtlMs).toISOString();

  removeExpiredOtps(store);
  store.otps[phone] = {
    phone,
    codeHash: otpHash(phone, code),
    expiresAt,
    attempts: 0,
    createdAt: new Date().toISOString()
  };

  await writeStore(store);

  return {
    phone,
    status: "local",
    localOtp: code,
    expiresAt
  } satisfies VerificationRequest;
}

function getTwilioConfig() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();

  if (!accountSid || !authToken || !serviceSid) {
    return null;
  }

  return {
    accountSid,
    authToken,
    serviceSid
  };
}

async function callTwilioVerify(
  pathName: string,
  body: Record<string, string>,
  config: NonNullable<ReturnType<typeof getTwilioConfig>>
) {
  const response = await fetch(
    `${twilioBaseUrl}/Services/${config.serviceSid}/${pathName}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${config.accountSid}:${config.authToken}`
        ).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams(body)
    }
  );
  const result = (await response.json()) as {
    status?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(result.message ?? "Twilio Verify request failed.");
  }

  return result;
}

export function isPhoneOtpConfigured() {
  return true;
}

export async function requestPhoneVerification(
  phoneInput: FormDataEntryValue | null | string
): Promise<VerificationRequest | null> {
  const phone = normalizePhoneNumber(phoneInput);

  if (!phone) {
    return null;
  }

  if (process.env.PHONE_AUTH_TEST_MODE === "true") {
    return {
      phone,
      status: "pending"
    } satisfies VerificationRequest;
  }

  const twilioConfig = getTwilioConfig();

  if (!twilioConfig) {
    return createLocalPhoneVerification(phone);
  }

  const result = await callTwilioVerify(
    "Verifications",
    {
      To: phone,
      Channel: "sms"
    },
    twilioConfig
  );

  return {
    phone,
    status: result.status ?? "pending"
  } satisfies VerificationRequest;
}

export async function verifyPhoneOtp({
  phone: phoneInput,
  code: codeInput,
  name: nameInput
}: {
  phone: FormDataEntryValue | null | string;
  code: FormDataEntryValue | null | string;
  name: FormDataEntryValue | null | string;
}) {
  const phone = normalizePhoneNumber(phoneInput);
  const code = normalizeOtp(codeInput);

  if (!phone || !code) {
    return null;
  }

  if (process.env.PHONE_AUTH_TEST_MODE === "true" && code !== testOtpCode) {
    return null;
  }

  if (process.env.PHONE_AUTH_TEST_MODE !== "true" && !getTwilioConfig()) {
    const store = await readStore();
    const storedOtp = store.otps[phone];

    if (!storedOtp || new Date(storedOtp.expiresAt).getTime() <= Date.now()) {
      delete store.otps[phone];
      await writeStore(store);
      return null;
    }

    if (
      storedOtp.attempts >= maxLocalOtpAttempts ||
      storedOtp.codeHash !== otpHash(phone, code)
    ) {
      store.otps[phone] = {
        ...storedOtp,
        attempts: storedOtp.attempts + 1
      };
      await writeStore(store);
      return null;
    }

    delete store.otps[phone];
    await writeStore(store);
  }

  if (process.env.PHONE_AUTH_TEST_MODE !== "true" && getTwilioConfig()) {
    const twilioConfig = getTwilioConfig();

    if (!twilioConfig) {
      return null;
    }

    const result = await callTwilioVerify(
      "VerificationCheck",
      {
        To: phone,
        Code: code
      },
      twilioConfig
    );

    if (result.status !== "approved") {
      return null;
    }
  }

  const store = await readStore();
  const now = new Date().toISOString();
  const existingUser = store.users.find((user) => user.phone === phone);
  const user: PhoneAuthUser = existingUser
    ? {
        ...existingUser,
        name: cleanName(nameInput, phone),
        updatedAt: now,
        lastSignInAt: now
      }
    : {
        id: randomUUID(),
        phone,
        name: cleanName(nameInput, phone),
        createdAt: now,
        updatedAt: now,
        lastSignInAt: now
      };

  store.users = existingUser
    ? store.users.map((storedUser) =>
        storedUser.phone === phone ? user : storedUser
      )
    : [...store.users, user];

  await writeStore(store);

  return user;
}
