import { randomUUID, randomInt } from "node:crypto";
import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import postgres from "postgres";

// Registration is rate-limited; do not replay account-creation scenarios.
test.describe.configure({ retries: 0 });

test("customer can register, update profile and save a single delivery address", { retries: 0 }, async ({ page }) => {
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

  const customerCart = await page.evaluate(async () => {
    const response = await fetch("/api/cart", { cache: "no-store" });
    return { status: response.status, body: await response.json() };
  });
  expect(customerCart.status).toBe(200);
  expect(customerCart.body.items).toEqual([]);

  const invalidCartMutation = await page.evaluate(async () => {
    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: "invalid-product", quantity: 100 }),
    });
    return { status: response.status };
  });
  expect(invalidCartMutation.status).toBe(400);

  for (const restrictedPath of [
    "/admin/roles",
    "/admin/audit",
    "/admin/products/new",
    "/admin/categories",
  ]) {
    await page.goto(restrictedPath);
    await expect(page).toHaveURL(/\/account\/?$/, {
      message: "a signed-in customer must not access " + restrictedPath,
    });
  }

  await page.goto("/account/profile");
  await expect(page.getByRole("heading", { name: "اطلاعات شخصی" })).toBeVisible();
  const profileForm = page.locator('form:has(input[name="firstName"]):visible').first();
  await profileForm.locator('input[name="firstName"]:visible').first().fill("کاربر به‌روز");
  await profileForm.locator('input[name="lastName"]:visible').first().fill("آزمون نهایی");
  await profileForm.locator('input[name="contactPhone"]:visible').first().fill(contactPhone);
  await page.getByRole("button", { name: "ذخیره اطلاعات" }).click();
  await expect(page.getByRole("status")).toContainText("اطلاعات حساب ذخیره شد.");

  await page.goto("/account/addresses");
  await expect(page.getByRole("heading", { name: "نشانی ارسال" })).toBeVisible();
  const addressForm = page.locator('form:has(input[name="recipientName"]):visible').first();
  await addressForm.locator('input[name="recipientName"]:visible').first().fill("گیرنده آزمایشی");
  await addressForm.locator('input[name="phoneNumber"]:visible').first().fill(contactPhone);
  await addressForm.locator('input[name="province"]:visible').first().fill("تهران");
  await addressForm.locator('input[name="city"]:visible').first().fill("تهران");
  await addressForm.locator('input[name="postalCode"]:visible').first().fill("1234567890");
  await addressForm.locator('input[name="buildingNumber"]:visible').first().fill("۱۲");
  await addressForm.locator('input[name="unit"]:visible').first().fill("۳");
  await addressForm.locator('input[name="addressLine"]:visible').first().fill("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");
  await addressForm.locator('textarea[name="deliveryNote"]:visible').first().fill("زنگ واحد سمت راست است.");
  await addressForm.getByRole("button", { name: "ثبت نشانی" }).click();
  await expect(page.getByRole("status")).toContainText("نشانی پیش‌فرض ثبت شد.");

  await page.reload();
  const savedAddressForm = page.locator('form:has(input[name="recipientName"]):visible').first();
  await expect(savedAddressForm.locator('input[name="recipientName"]:visible').first()).toHaveValue("گیرنده آزمایشی");
  await expect(savedAddressForm.locator('input[name="addressLine"]:visible').first()).toHaveValue("خیابان آزمایش، کوچه نمونه، پلاک ۱۲");

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("The E2E database URL must be configured.");
  }
  const sql = postgres(databaseUrl, { max: 1, prepare: false });
  const categoryId = randomUUID();
  const productId = randomUUID();
  const productSlug = `cart-e2e-${productId}`;

  try {
    await sql`
      INSERT INTO category (id, name, slug)
      VALUES (${categoryId}, 'Cart E2E Category', ${productSlug})
    `;
    await sql`
      INSERT INTO product (
        id, sku, title, slug, brand, price_toman,
        stock_quantity, category_id, status
      )
      VALUES (
        ${productId}, ${`CART-${productId}`},
        'محصول آزمایشی سبد', ${productSlug},
        'Nuvera Test', '100000', 5, ${categoryId}, 'PUBLISHED'
      )
    `;

    const added = await page.evaluate(async (id) => {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 2 }),
      });
      return { status: response.status, body: await response.json() };
    }, productId);
    expect(added.status).toBe(200);

    const persistedBeforeReload = await page.evaluate(async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      return { status: response.status, body: await response.json() };
    });
    expect(persistedBeforeReload.status).toBe(200);
    expect(persistedBeforeReload.body.items).toContainEqual({
      productId,
      quantity: 2,
    });

    await page.reload();
    const persistedAfterReload = await page.evaluate(async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      return { status: response.status, body: await response.json() };
    });
    expect(persistedAfterReload.status).toBe(200);
    expect(persistedAfterReload.body.items).toContainEqual({
      productId,
      quantity: 2,
    });

    const updated = await page.evaluate(async (id) => {
      const response = await fetch("/api/cart/items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 3 }),
      });
      return response.status;
    }, productId);
    expect(updated).toBe(200);

    const afterUpdate = await page.evaluate(async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      return response.json();
    });
    expect(afterUpdate.items).toContainEqual({ productId, quantity: 3 });

    const removed = await page.evaluate(async (id) => {
      const response = await fetch("/api/cart/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id }),
      });
      return response.status;
    }, productId);
    expect(removed).toBe(200);

    const afterRemove = await page.evaluate(async () => {
      const response = await fetch("/api/cart", { cache: "no-store" });
      return response.json();
    });
    expect(afterRemove.items).toEqual([]);
  } finally {
    await sql`DELETE FROM product WHERE id = ${productId}`;
    await sql`DELETE FROM category WHERE id = ${categoryId}`;
    await sql.end();
  }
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

  const guestCart = await page.evaluate(async () => {
    const response = await fetch("/api/cart", { cache: "no-store" });
    return { status: response.status };
  });
  expect(guestCart.status).toBe(401);

  const guestMutation = await page.evaluate(async () => {
    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: "invalid-product", quantity: 1 }),
    });
    return { status: response.status };
  });
  expect(guestMutation.status).toBe(401);
  await expect(page.getByRole("heading", { name: "سبد خرید", exact: true })).toBeVisible();
  await expect(page.getByText("سبد خرید شما خالی است")).toBeVisible();
  await expect(page.getByRole("link", { name: "مشاهدهٔ فروشگاه" })).toHaveAttribute("href", "/shop");
  await expect(page.getByRole("link", { name: "ورود به حساب برای ذخیرهٔ سبد" })).toHaveAttribute("href", "/login");
});
