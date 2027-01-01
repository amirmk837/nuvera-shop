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
  await page.getByLabel("شماره موبایل", { exact: true }).fill(contactPhone);
  await page.getByLabel("آدرس ایمیل", { exact: true }).fill(email);
  await page.getByLabel("رمز عبور", { exact: true }).fill(password);
  await page.getByRole("button", { name: "ساخت حساب کاربری" }).click();

  await expect(page).toHaveURL(/\/account\/?$/, { timeout: 25_000 });
  await expect(page.getByRole("heading", { name: /حساب کاربری|سلام/ })).toBeVisible();

  await page.goto("/account/profile");
  await expect(page.getByRole("heading", { name: "اطلاعات شخصی" })).toBeVisible();
  await page.getByLabel("نام", { exact: true }).fill("کاربر به‌روز");
  await page.getByLabel("نام خانوادگی", { exact: true }).fill("آزمون نهایی");
  await page.getByLabel("شماره موبایل", { exact: true }).fill(contactPhone);
  await page.getByRole("button", { name: "ذخیره اطلاعات" }).click();
  await expect(page.getByRole("status")).toContainText("اطلاعات حساب ذخیره شد.");

  await page.goto("/account/addresses");
  await expect(page.getByRole("heading", { name: "نشانی ارسال" })).toBeVisible();
  await page.getByLabel("نام گیرنده", { exact: true }).fill("گیرنده آزمایشی");
  await page.getByLabel("شماره همراه گیرنده", { exact: true }).fill(contactPhone);
  await page.getByLabel("استان", { exact: true }).fill("تهران");
  await page.getByLabel("شهر", { exact: true }).fill("تهران");
  await page.getByLabel("کد پستی", { exact: true }).fill("1234567890");
  await page.getByLabel("پلاک", { exact: true }).fill("۱۲");
  await page.getByLabel("واحد", { exact: true }).fill("۳");
  await page.getByLabel("نشانی کامل", { exact: true }).fill("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");
  await page.getByLabel("توضیحات تحویل", { exact: true }).fill("زنگ واحد سمت راست است.");
  await page.getByRole("button", { name: "ثبت نشانی" }).click();
  await expect(page.getByRole("status")).toContainText("نشانی پیش‌فرض ثبت شد.");

  await page.reload();
  await expect(page.getByLabel("نام گیرنده", { exact: true })).toHaveValue("گیرنده آزمایشی");
  await expect(page.getByLabel("نشانی کامل", { exact: true })).toHaveValue("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");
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
  await expect(page.getByRole("heading", { name: "سبد خرید" })).toBeVisible();
  await expect(page.getByText("سبد خرید شما خالی است")).toBeVisible();
  await expect(page.getByRole("link", { name: "مشاهدهٔ فروشگاه" })).toHaveAttribute("href", "/shop");
});
