import { encode } from "@auth/core/jwt";
import { expect, test } from "@playwright/test";

test.use({
  channel: "chrome"
});

test.beforeEach(async ({ context }) => {
  const cookieName = "authjs.session-token";
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is required for the authenticated smoke test.");
  }

  const sessionToken = await encode({
    maxAge: 60 * 60,
    salt: cookieName,
    secret,
    token: {
      email: "aarav@example.com",
      name: "Aarav",
      picture: null,
      sub: "e2e-user"
    }
  });

  await context.addCookies([
    {
      name: cookieName,
      url: "http://127.0.0.1:3100",
      value: sessionToken
    }
  ]);
});

test("main productivity flows work", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Selected task" })).toBeVisible();
  await page
    .getByRole("button", { name: "Open account menu for Aarav" })
    .click();
  await expect(page.getByText("aarav@example.com", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();
  await page
    .getByRole("button", { name: "Open account menu for Aarav" })
    .click();

  await page.getByRole("button", { name: "Add another task" }).click();
  await page.getByLabel("Task title").fill("Smoke test task");
  await page.getByLabel("Category").fill("Testing");
  await page.getByLabel("Start time").fill("10:00 AM");
  await page.getByRole("button", { name: "Create task" }).click();
  await expect(page.getByText("Smoke test task").first()).toBeVisible();

  await page.getByRole("button", { name: "Complete" }).first().click();
  await expect(page.getByRole("status").getByText("Task completed")).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).first().click();
  await expect(page.getByRole("status").getByText("Stopwatch started")).toBeVisible();

  await page.getByRole("button", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Focus rhythm" })).toBeVisible();
  await page.getByRole("button", { name: "Day" }).click();
  await expect(page.getByText("Hourly planned vs actual deep work today")).toBeVisible();
  await page.getByRole("button", { name: "Month" }).click();
  await expect(page.getByText("Weekly planned vs actual deep work this month")).toBeVisible();

  await page.getByRole("button", { name: "Roadmap" }).first().click();
  await page.getByPlaceholder("Example: Become AI engineer in 6 months").fill("become AI engineer");
  await page.getByRole("button", { name: "Generate roadmap" }).click();
  await expect(page.getByText("PyTorch", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Complete" }).first().click();
  await expect(page.getByRole("status").getByText("Roadmap week completed")).toBeVisible();

  await page
    .getByRole("button", { name: "Open account menu for Aarav" })
    .click();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Sign in to your productivity workspace"
    })
  ).toBeVisible();
});
