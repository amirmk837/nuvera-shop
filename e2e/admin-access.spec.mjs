import { randomInt, randomUUID } from "node:crypto";
import postgres from "postgres";
import { test, expect } from "@playwright/test";

// Registration is rate-limited; never replay a test that creates an account.
test.describe.configure({ retries: 0 });

// This scenario changes a user role directly in the disposable CI database.
// Keep it CI-only so a local developer database is never modified by this test.
test(
  "root administrator can manage custom roles and inspect audit records",
  { retries: 0 },
  async ({ page }, testInfo) => {
    test.skip(process.env.CI !== "true", "requires the disposable GitHub Actions database");
    test.skip(
      testInfo.project.name !== "desktop-chromium",
      "run the account-creation flow once; responsive screenshots cover mobile separately",
    );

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
    await registrationForm.locator('input[autocomplete="tel"]').fill(contactPhone);
    await registrationForm.locator('input[type="email"]').fill(email);
    await registrationForm.locator('input[autocomplete="new-password"]').fill(password);

    const signUpResponsePromise = page.waitForResponse((response) => {
      return (
        response.request().method() === "POST" &&
        new URL(response.url()).pathname.endsWith("/sign-up/email")
      );
    });
    await registrationForm.getByRole("button", { name: "ساخت حساب کاربری" }).click();
    const signUpResponse = await signUpResponsePromise;
    expect(
      signUpResponse.ok(),
      "administrator test account should be created successfully",
    ).toBe(true);
    await expect(page).toHaveURL(/\/account\/?$/, { timeout: 25_000 });

    // Verify the default-deny boundary before granting the root-admin role.
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/account\/?$/, { timeout: 15_000 });

    const sql = postgres(process.env.DATABASE_URL || "", {
      max: 1,
      connect_timeout: 10,
    });
    try {
      const promoted = await sql`
        UPDATE "user"
        SET role = 'admin', admin_role_id = NULL, updated_at = NOW()
        WHERE lower(email) = ${email}
        RETURNING id
      `;
      expect(promoted).toHaveLength(1);
    } finally {
      await sql.end();
    }

    // Re-authenticate so Better Auth issues a fresh session containing the new role.
    await page.context().clearCookies();
    await page.goto("/login");
    const loginForm = page.locator('form[data-mode="login"]');
    await loginForm.locator('input[type="email"]:visible').first().fill(email);
    await loginForm.locator('input[type="password"]:visible').first().fill(password);
    const signInResponsePromise = page.waitForResponse((response) => {
      return (
        response.request().method() === "POST" &&
        new URL(response.url()).pathname.endsWith("/sign-in/email")
      );
    });
    await loginForm.locator('button[type="submit"]:visible').first().click();
    const signInResponse = await signInResponsePromise;
    expect(signInResponse.ok(), "root administrator should be able to sign in").toBe(true);
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 25_000 });
    await expect(page.getByRole("heading", { name: /سلام/ })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("admin-dashboard-desktop.png"),
      fullPage: true,
    });

    // Exercise the real role-creation Server Action and its database transaction.
    await page.goto("/admin/roles");
    await expect(page.getByRole("heading", { name: "نقش‌ها و دسترسی‌ها" })).toBeVisible();
    const roleKey = "e2e_role_" + suffix;
    const roleName = "نقش پشتیبانی " + suffix;
    const createRoleForm = page.locator("form").filter({
      has: page.getByPlaceholder("inventory_editor"),
    });
    await createRoleForm.locator('input[name="key"]').fill(roleKey);
    await createRoleForm.locator('input[name="name"]').fill(roleName);
    await createRoleForm.locator('input[name="description"]').fill("نقش ساخته‌شده در آزمون مرورگری");
    await createRoleForm.locator('input[name="permissions"][value="support.reply"]').check();
    await createRoleForm.getByRole("button", { name: "ایجاد نقش" }).click();

    await expect(page).toHaveURL(/\/admin\/roles\?created=1$/);
    await expect(page.getByRole("status")).toContainText("نقش جدید ایجاد شد.");
    const createdRole = page.locator("article").filter({ hasText: roleKey }).first();
    await expect(createdRole).toContainText(roleName);
    await page.screenshot({
      path: testInfo.outputPath("admin-roles-desktop.png"),
      fullPage: true,
    });

    // The root administrator must not be demoted through the normal role form.
    const assignmentForm = page.locator("form").filter({
      has: page.getByPlaceholder("user@example.com"),
    });
    await assignmentForm.locator('input[name="email"]').fill(email);
    await assignmentForm.locator('select[name="staffRole"]').selectOption("customer");
    await assignmentForm.getByRole("button", { name: "اعمال دسترسی" }).click();
    await expect(page).toHaveURL(/\/admin\/roles\?error=root_admin$/);
    await expect(page.locator("main p[role=\"alert\"]")).toContainText("نقش مدیر اصلی");

    // Creating the custom role must leave an auditable event.
    await page.goto("/admin/audit");
    await expect(page.getByRole("heading", { name: "گزارش رویدادهای مدیریتی" })).toBeVisible();
    await expect(page.getByText("ایجاد نقش", { exact: true })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("admin-audit-desktop.png"),
      fullPage: true,
    });

    // Capture a real narrow viewport and check that the admin table is contained.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin/roles");
    await expect(page.getByRole("heading", { name: "نقش‌ها و دسترسی‌ها" })).toBeVisible();
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow, "admin roles page must not overflow horizontally on mobile").toBe(false);
    await page.screenshot({
      path: testInfo.outputPath("admin-roles-mobile-light.png"),
      fullPage: true,
    });

    await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.screenshot({
      path: testInfo.outputPath("admin-roles-mobile-dark.png"),
      fullPage: true,
    });
  },
);
