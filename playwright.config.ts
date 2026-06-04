import { defineConfig } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const authSecret =
  process.env.AUTH_SECRET ??
  "ai-productivity-e2e-auth-secret-only-for-local-automated-tests";

process.env.AUTH_SECRET = authSecret;

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3100"
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    env: {
      AUTH_SECRET: authSecret
    },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    url: "http://127.0.0.1:3100"
  }
});
