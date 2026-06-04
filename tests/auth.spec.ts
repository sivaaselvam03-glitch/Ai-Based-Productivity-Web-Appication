import { expect, test } from "@playwright/test";

test.use({
  channel: "chrome"
});

test("users can sign in with mobile OTP", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Sign in to your productivity workspace"
    })
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Continue in demo mode" })).toHaveCount(0);

  await page.getByLabel("Full name").fill("Aarav Mobile");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByRole("button", { name: "Send OTP" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Local OTP generated for +919876543210."
  );
  const localOtpText = await page.getByText(/Local OTP:/).textContent();
  const otp = localOtpText?.match(/\d{6}/)?.[0];

  if (!otp) {
    throw new Error("Expected a local OTP to be shown for local sign-in.");
  }

  await page.getByLabel("OTP").fill(otp);
  await page.getByRole("button", { name: "Verify OTP" }).click();

  await expect(page.getByRole("heading", { name: "Selected task" })).toBeVisible();
  await page
    .getByRole("button", { name: "Open account menu for Aarav Mobile" })
    .click();
  await expect(page.getByText("+919876543210", { exact: true })).toBeVisible();

  const localWorkspaceKeys = await page.evaluate(() =>
    Object.keys(window.localStorage).filter((key) =>
      key.startsWith("ai-productivity-workspace:")
    )
  );

  expect(localWorkspaceKeys.length).toBeGreaterThan(0);
});
