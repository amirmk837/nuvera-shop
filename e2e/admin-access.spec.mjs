import { execFileSync } from "node:child_process";
import { randomInt, randomUUID } from "node:crypto";
import postgres from "postgres";
import { test, expect } from "@playwright/test";

test.describe.configure({ retries: 0 });

test("root administrator can manage custom roles and inspect audit records", async ({ page }, testInfo) => {
  test.skip(process.env.CI !== "true", "requires the disposable GitHub Actions database");
  test.skip(testInfo.project.name !== "desktop-chromium", "the admin flow creates one test account");

  const suffix = randomUUID().replaceAll("-", "").slice(0, 14);
  const email = "nuvera-admin-e2e-" + suffix + "@example.test";
  const contactPhone = "09" + String(randomInt(100000000, 1_000_000_000));
  const password = "Nuvera-Admin-E2E-2027!";

  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "به خانوادهٔ نوورا بپیوندید" })).toBeVisible();

  const registrationForm = page.locator('form[data-mode="register"]');
  await registrationForm.getByLabel("نام", { exact: true }).fill("مدیر");
  await registrationForm.getByLabel("نام خانوادگی", { exact: true }).fill("آزمایشی");
  await registrationForm.locator('input[autocomplete="tel"]:visible').first().fill(contactPhone);
  await registrationForm.locator('input[type="email"]:visible').first().fill(email);
  await registrationForm.locator('input[autocomplete="new-password"]:visible').first().fill(password);

  const signUpResponsePromise = page.waitForResponse((response) =>
    response.request().method() === "POST" &&
    new URL(response.url()).pathname.endsWith("/sign-up/email")
  );
  await registrationForm.getByRole("button", { name: "ساخت حساب کاربری" }).click();
  const signUpResponse = await signUpResponsePromise;
  expect(signUpResponse.ok(), "administrator test account should be created").toBe(true);
  await expect(page).toHaveURL(/\/account\/?$/, { timeout: 25_000 });

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/account\/?$/, { timeout: 15_000 });

  // Verify only the disposable test account, then use the repository's guarded
  // initial-admin bootstrap utility. The test never writes a privileged role.
  const sql = postgres(process.env.DATABASE_URL || "", { max: 1, connect_timeout: 10 });
  try {
    const verified = await sql.unsafe(
      'UPDATE "user" SET email_verified = TRUE, updated_at = NOW() WHERE lower(email) = $1 RETURNING id',
      [email],
    );
    expect(verified).toHaveLength(1);
  } finally {
    await sql.end();
  }
  execFileSync("npx", ["tsx", "scripts/bootstrap-admin.ts", email], {
    env: process.env,
    stdio: "pipe",
  });

  await page.context().clearCookies();
  await page.goto("/login");
  const loginForm = page.locator('form[data-mode="login"]');
  await loginForm.locator('input[type="email"]:visible').first().fill(email);
  await loginForm.locator('input[type="password"]:visible').first().fill(password);
  const signInResponsePromise = page.waitForResponse((response) =>
    response.request().method() === "POST" &&
    new URL(response.url()).pathname.endsWith("/sign-in/email")
  );
  await loginForm.locator('button[type="submit"]:visible').first().click();
  const signInResponse = await signInResponsePromise;
  expect(signInResponse.ok(), "root administrator should be able to sign in").toBe(true);
  await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 25_000 });
  await expect(page.getByRole("heading", { name: /سلام/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("admin-dashboard-desktop.png"), fullPage: true });

  await page.goto("/admin/roles");
  await expect(page.getByRole("heading", { name: "نقش‌ها و دسترسی‌ها" })).toBeVisible();
  const roleKey = "e2e_role_" + suffix;
  const roleName = "نقش پشتیبانی " + suffix;
  const createRoleForm = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "ایجاد نقش سفارشی" }) })
    .locator("form");
  await createRoleForm.locator('input[name="key"]:visible').first().fill(roleKey);
  await createRoleForm.locator('input[name="name"]:visible').first().fill(roleName);
  await createRoleForm.locator('input[name="description"]:visible').first().fill("نقش ساخته‌شده در آزمون مرورگری");
  await createRoleForm.locator('input[name="permissions"][value="support.reply"]:visible').first().check();
  await createRoleForm.getByRole("button", { name: "ایجاد نقش" }).click();

  await expect(page).toHaveURL(/\/admin\/roles\?created=1$/);
  await expect(page.getByRole("status")).toContainText("نقش جدید ایجاد شد.");
  const createdRole = page.locator("article").filter({ hasText: roleKey }).first();
  await expect(createdRole).toContainText(roleName);
  await page.screenshot({ path: testInfo.outputPath("admin-roles-desktop.png"), fullPage: true });

  const assignmentForm = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "اختصاص نقش به حساب" }) })
    .locator("form");
  await assignmentForm.locator('input[name="email"]:visible').first().fill(email);
  await assignmentForm.locator('select[name="staffRole"]:visible').first().selectOption("customer");
  await assignmentForm.getByRole("button", { name: "اعمال دسترسی" }).click();
  await expect(page).toHaveURL(/\/admin\/roles\?error=root_admin$/);
  await expect(page.locator('main p[role="alert"]')).toContainText("نقش مدیر اصلی");

  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: "گزارش رویدادهای مدیریتی" })).toBeVisible();
  const roleCreatedEvent = page.locator("article").filter({ has: page.getByRole("heading", { name: "ایجاد نقش", exact: true }) }).first();
  await expect(roleCreatedEvent).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("admin-audit-desktop.png"), fullPage: true });

  await page.goto("/admin/shipping");
  await expect(page.getByRole("heading", { name: "تنظیمات ارسال" })).toBeVisible();
  const shippingForm = page.locator("form").filter({
    has: page.getByRole("button", { name: "ذخیره تنظیمات ارسال" }),
  });
  await shippingForm.locator('input[name="isEnabled"]').check();
  await shippingForm.locator('input[name="feeToman"]').fill("25000");
  await shippingForm.locator('input[name="freeShippingThresholdToman"]').fill("300000");
  await shippingForm.getByRole("button", { name: "ذخیره تنظیمات ارسال" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/admin/shipping" && url.searchParams.get("updated") === "1");
  await expect(page.getByRole("status")).toContainText("تنظیمات ارسال ذخیره شد.");
  await expect(shippingForm.locator('input[name="isEnabled"]:visible').first()).toBeChecked();
  await expect(shippingForm.locator('input[name="feeToman"]:visible').first()).toHaveValue("25000");
  await expect(shippingForm.locator('input[name="freeShippingThresholdToman"]:visible').first()).toHaveValue("300000");
  await page.screenshot({ path: testInfo.outputPath("admin-shipping-desktop.png"), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/roles");
  await expect(page.getByRole("heading", { name: "نقش‌ها و دسترسی‌ها" })).toBeVisible();
  const mobileOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > window.innerWidth
  );
  expect(mobileOverflow, "admin roles page must not overflow horizontally on mobile").toBe(false);
  await page.screenshot({ path: testInfo.outputPath("admin-roles-mobile-light.png"), fullPage: true });
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await page.screenshot({ path: testInfo.outputPath("admin-roles-mobile-dark.png"), fullPage: true });
});
