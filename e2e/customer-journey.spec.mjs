import { randomUUID, randomInt } from "node:crypto";
import { test, expect } from "@playwright/test";

test("customer can register, update profile and save a single delivery address", async ({ page }) => {
  const suffix = randomUUID().replaceAll("-", "").slice(0, 14);
  const email = "nuvera-e2e-" + suffix + "@example.test";
  const contactPhone = "09" + String(randomInt(100000000, 1_000_000_000));
  const password = "Nuvera-E2E-2027!";

  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "به خانوادهٔ نوورا بپیوندید" })).toBeVisible();

  await page.getByLabel("نام", { exact: true }).fill("کاربر");
  await page.getByLabel("نام خانوادگی", { exact: true }).fill("آزمایشی");
  await page.locator('form[data-mode="register"] input[autocomplete="tel"]').fill(contactPhone);
  await page.locator('form[data-mode="register"] input[type="email"]').fill(email);
  await page.locator('form[data-mode="register"] input[autocomplete="new-password"]').fill(password);
  const signUpResponsePromise = page.waitForResponse((response) => {
    const request = response.request();
    return (
      request.method() === "POST" &&
      new URL(response.url()).pathname.endsWith("/sign-up/email")
    );
  });
  await page.getByRole("button", { name: "ساخت حساب کاربری" }).click();

  const signUpResponse = await signUpResponsePromise;
  const signUpResponseBody = await signUpResponse.text();
  expect(
    signUpResponse.ok(),
    "email sign-up should be accepted by Better Auth: " + signUpResponseBody,
  ).toBe(true);

  try {
    await expect(page).toHaveURL(/\/account\/?$/, { timeout: 25_000 });
  } catch {
    const formError = await page.getByRole("alert").textContent().catch(() => null);
    throw new Error(
      "Customer sign-up did not establish the account session. " +
      "HTTP " + signUpResponse.status() +
      "; response=" + signUpResponseBody +
      "; formError=" + (formError || "none"),
    );
  }
  await expect(page.getByRole("heading", { name: /حساب کاربری|سلام/ })).toBeVisible();

  await page.goto("/account/profile");
  await expect(page.getByRole("heading", { name: "اطلاعات شخصی" })).toBeVisible();
  await page.getByLabel("نام", { exact: true }).fill("کاربر به‌روز");
  await page.getByLabel("نام خانوادگی", { exact: true }).fill("آزمون نهایی");
  await page.locator('input[name="contactPhone"]').fill(contactPhone);
  await page.getByRole("button", { name: "ذخیره اطلاعات" }).click();
  await expect(page.getByRole("status")).toContainText("اطلاعات حساب ذخیره شد.");

  await page.goto("/account/addresses");
  await expect(page.getByRole("heading", { name: "نشانی ارسال" })).toBeVisible();
  await page.locator('input[name="recipientName"]').fill("گیرنده آزمایشی");
  await page.locator('input[name="phoneNumber"]').fill(contactPhone);
  await page.locator('input[name="province"]').fill("تهران");
  await page.locator('input[name="city"]').fill("تهران");
  await page.locator('input[name="postalCode"]').fill("1234567890");
  await page.locator('input[name="buildingNumber"]').fill("۱۲");
  await page.locator('input[name="unit"]').fill("۳");
  await page.locator('input[name="addressLine"]').fill("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");
  await page.locator('textarea[name="deliveryNote"]').fill("زنگ واحد سمت راست است.");
  await page.getByRole("button", { name: "ثبت نشانی" }).click();
  await expect(page.getByRole("status")).toContainText("نشانی پیش‌فرض ثبت شد.");

  await page.reload();
  await expect(page.locator('input[name="recipientName"]')).toHaveValue("گیرنده آزمایشی");
  await expect(page.locator('input[name="addressLine"]')).toHaveValue("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");
});

test("login and registration mode switch remains usable", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "خوش برگشتید" })).toBeVisible();

  await page.getByRole("button", { name: "ثبت‌نام کنید" }).click();
  await expect(page.locator('form[data-mode="register"]')).toBeVisible();
  await expect(page.getByRole("heading", { name: "به خانوادهٔ نوورا بپیوندید" })).toBeVisible();

  await page.getByRole("button", { name: "وارد شوید" }).click();
  await expect(page.locator('form[data-mode="login"]')).toBeVisible();
  await expect(page.getByRole("heading", { name: "خوش برگشتید" })).toBeVisible();

  const noHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(noHorizontalOverflow, "auth screen should not overflow horizontally").toBe(true);
});

test("empty cart directs the customer back to the storefront", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "سبد خرید", exact: true })).toBeVisible();
  await expect(page.getByText("سبد خرید شما خالی است")).toBeVisible();
  await expect(page.getByRole("link", { name: "مشاهدهٔ فروشگاه" })).toHaveAttribute("href", "/shop");
});
