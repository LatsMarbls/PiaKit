import { expect, test, type Page } from "@playwright/test";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Work email").fill("dev@latsmarbls.com");
  await page.locator('input[type="password"]').fill("password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admins/, { timeout: 30_000 });
}

test("unauthenticated visitors are sent to sign in", async ({ page }) => {
  await page.goto("/admins");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("super admin signs in and receives every permission", async ({ page }) => {
  await login(page);

  await expect(page.getByText("dev@latsmarbls.com").first()).toBeVisible();
  await expect(page.getByText("LatsMarbls").first()).toBeVisible();

  const response = await page.request.get("/api/me");
  expect(response.status()).toBe(200);
  const me = await response.json();
  expect(me.email).toBe("dev@latsmarbls.com");
  expect(me.role).toBe("Super Admin");
  expect(me.isSuperAdmin).toBe(true);
  expect(me.permissions).toHaveLength(15);
});

test("super admin role is locked and cannot be edited", async ({ page }) => {
  await login(page);
  await page.goto("/roles");
  await expect(page.getByText("Super Admin").first()).toBeVisible();
  await expect(page.getByText("Locked").first()).toBeVisible();

  const response = await page.goto("/roles/super_admin/edit");
  expect(response?.status()).toBe(404);
});

test("role create requires a name before submitting", async ({ page }) => {
  await login(page);
  await page.goto("/roles/new");

  const create = page.getByRole("button", { name: "Create role" });
  await expect(create).toBeDisabled();
  await page.getByPlaceholder("e.g. Content editor").fill("QA role");
  await expect(create).toBeEnabled();
});

test("invalid invite links are rejected without signing in", async ({ page }) => {
  await page.goto("/invite/not-a-real-token");
  await expect(page.getByText("This invite is no longer valid.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to sign in" })).toBeVisible();
});

test("profile saves and the session dialog lists this device", async ({ page }) => {
  await login(page);
  await page.goto("/profile/edit");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/profile$/, { timeout: 30_000 });

  await page.getByRole("button", { name: "Manage sessions" }).click();
  await expect(page.getByText("Current session")).toBeVisible();
  await expect(page.getByText("This device").first()).toBeVisible();
});

test("forgot password sends a reset link and shows the inbox step", async ({ page }) => {
  await page.goto("/forgot");
  await page.getByLabel("Work email").fill("dev@latsmarbls.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page).toHaveURL(/\/forgot\/verify/);
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Resend reset link" })).toBeVisible();
});

test("admin filters and detail dialog work", async ({ page }) => {
  await login(page);
  await page.goto("/admins");

  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeVisible();

  await page.getByRole("button", { name: /View .*admin/i }).first().click();
  await expect(page.getByText("Assign role")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).first().click();
});

test("permissions export downloads a CSV", async ({ page }) => {
  await login(page);
  await page.goto("/permissions");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export list" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("permissions.csv");
});

test("preferences persist and reset", async ({ page }) => {
  await login(page);
  await page.goto("/settings");

  await page.getByRole("button", { name: "Violet" }).click();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByText("Preferences saved")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Light active")).toBeVisible();

  await page.getByRole("button", { name: "Reset to Light" }).click();
  await expect(page.getByText("Light active")).toBeVisible();
});

test("customers can be created, edited and archived", async ({ page }) => {
  await login(page);
  await page.goto("/customers");

  await page.getByRole("button", { name: "Create customer" }).click();
  await page.getByLabel("Full name").fill("Test Customer");
  await page.getByLabel("Email").fill("test.customer@example.com");
  await page.getByLabel("Company").fill("Test Co");
  await page.getByRole("button", { name: "Create customer" }).last().click();
  await expect(page.getByText("Test Customer").first()).toBeVisible();

  await page.getByRole("button", { name: "Edit Test Customer" }).click();
  await page.getByLabel("Company").fill("Updated Co");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Customer updated")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Archive Test Customer" }).click();
  await expect(page.getByText("Test Customer").first()).toBeVisible();
});

