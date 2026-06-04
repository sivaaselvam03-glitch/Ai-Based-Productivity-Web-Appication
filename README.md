# AI Productivity App

A Next.js productivity dashboard with mobile OTP sign-in and local browser
workspace storage.

## Sign-In Setup

The app works locally without an SMS provider. If Twilio Verify credentials are
blank, the sign-in screen generates a local OTP and shows it on the page.

1. Copy `.env.example` to `.env.local`.
2. Generate the Auth.js session secret:

   ```bash
   npx auth secret
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

Optional: add Twilio Verify credentials to send real SMS OTP codes:

```text
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SERVICE_SID=
PHONE_AUTH_DEFAULT_COUNTRY_CODE=+91
```

Verified mobile users are stored locally in `data/auth-store.json` for this
project. Workspace data such as tasks, schedules, roadmaps, profile display
name, and theme are stored in the user's browser local storage and reused later
on the same device.
