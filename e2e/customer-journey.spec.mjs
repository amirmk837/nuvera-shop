import { randomUUID, randomInt } from "node:crypto";
import postgres from "postgres";
import { test, expect } from "@playwright/test";

// Registration is rate-limited; do not replay account-creation scenarios.
test.describe.configure({ retries: 0 });

let integrationSql = null;
let seededCategoryId = null;
let seededProductId = null;

test.afterEach(async () => {
  if (!integrationSql) return;
  try {
    if (seededProductId) {
      await integrationSql.unsafe("DELETE FROM product WHERE id = $1", [seededProductId]);
    }
    if (seededCategoryId) {
      await integrationSql.unsafe("DELETE FROM category WHERE id = $1", [seededCategoryId]);
    }
  } finally {
    await integrationSql.end();
    integrationSql = null;
    seededCategoryId = null;
    seededProductId = null;
  }
});

test("customer can register, update profile and save a single delivery address", { retries: 0 }, async ({ page }, testInfo) => {
  const suffix = randomUUID().replaceAll("-", "").slice(0, 14);
  const email = "nuvera-e2e-" + suffix + "@example.test";
  const contactPhone = "09" + String(randomInt(100000000, 1_000_000_000));
  const password = "Nuvera-E2E-2027!";
  seededCategoryId = randomUUID();
  seededProductId = randomUUID();
  integrationSql = postgres(process.env.DATABASE_URL || "", {
    max: 1,
    prepare: false,
    connect_timeout: 10,
    idle_timeout: 1,
  });
  await integrationSql.unsafe(
    "INSERT INTO category (id, name, slug, is_active) VALUES ($1, $2, $3, true)",
    [seededCategoryId, "Cart E2E", "cart-e2e-" + seededCategoryId],
  );
  await integrationSql.unsafe(
    "INSERT INTO product (id, sku, title, slug, brand, price_toman, stock_quantity, category_id, status) VALUES ($1, $2, $3, $4, $5, $6, 10, $7, 'PUBLISHED')",
    [seededProductId, "CART-E2E-" + seededProductId, "Cart integration product", "cart-e2e-" + seededProductId, "Nuvera", "100000", seededCategoryId],
  );
  await integrationSql.unsafe(
    "INSERT INTO shipping_config (id, is_enabled, fee_toman, free_shipping_threshold_toman) VALUES ('default', TRUE, 25000, 300000) ON CONFLICT (id) DO UPDATE SET is_enabled = TRUE, fee_toman = 25000, free_shipping_threshold_toman = 300000",
  );

  await page.addInitScript(({ productId }) => {
    localStorage.setItem("theme", "light");
    localStorage.setItem("nuvera-cart-v1", JSON.stringify([{ productId, quantity: 2 }]));
  }, { productId: seededProductId });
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

  const readCartQuantity = () => page.evaluate(async (productId) => {
    const response = await fetch("/api/cart", { cache: "no-store" });
    if (!response.ok) return 0;
    const payload = await response.json();
    return payload.items.find((item) => item.productId === productId)?.quantity ?? 0;
  }, seededProductId);

  await expect.poll(readCartQuantity, { timeout: 15_000 }).toBe(2);

  const mergeKey = randomUUID();
  const replayGuestMerge = () => page.evaluate(async ({ productId, mergeKey }) => {
    const response = await fetch("/api/cart/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mergeKey, items: [{ productId, quantity: 3 }] }),
    });
    if (!response.ok) throw new Error("Guest cart merge failed: " + response.status);
    return response.json();
  }, { productId: seededProductId, mergeKey });

  const firstMerge = await replayGuestMerge();
  expect(firstMerge.items.find((item) => item.productId === seededProductId)?.quantity).toBe(5);
  const repeatedMerge = await replayGuestMerge();
  expect(repeatedMerge.items.find((item) => item.productId === seededProductId)?.quantity).toBe(5);

  await page.reload();
  await expect.poll(readCartQuantity, { timeout: 15_000 }).toBe(5);
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "سبد خرید", exact: true })).toBeVisible();
  const cartArticle = page.locator("article").filter({ hasText: "Cart integration product" }).first();
  await expect(cartArticle).toBeVisible();
  await cartArticle.getByRole("button", { name: "افزایش تعداد" }).click();
  await expect.poll(readCartQuantity, { timeout: 15_000 }).toBe(6);
  await page.reload();
  await expect.poll(readCartQuantity, { timeout: 15_000 }).toBe(6);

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
  const profileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(profileOverflow, "customer profile must not overflow horizontally").toBe(false);
  await page.screenshot({
    path: testInfo.outputPath("account-profile-light.png"),
    fullPage: true,
  });
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await page.screenshot({
    path: testInfo.outputPath("account-profile-dark.png"),
    fullPage: true,
  });
  await page.evaluate(() => document.documentElement.classList.remove("dark"));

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

  const checkoutQuote = await page.evaluate(async () => {
    const response = await fetch("/api/checkout/quote", { cache: "no-store" });
    if (!response.ok) throw new Error("Checkout quote failed: " + response.status);
    return response.json();
  });
  expect(checkoutQuote.canProceed).toBe(true);
  expect(checkoutQuote.issues).toEqual([]);
  expect(checkoutQuote.subtotalToman).toBe("600000");
  expect(checkoutQuote.shippingFeeToman).toBe("0");
  expect(checkoutQuote.totalToman).toBe("600000");

  const orderGate = await page.evaluate(async () => {
    const response = await fetch("/api/checkout/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": "a54f5b48-10f0-42a9-9f27-3b4a77b9531c",
      },
    });
    return { status: response.status, body: await response.json() };
  });
  expect(orderGate.status).toBe(503);
  expect(orderGate.body.error).toBe("CHECKOUT_NOT_READY");

  const addressOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(addressOverflow, "customer address page must not overflow horizontally").toBe(false);
  await page.screenshot({
    path: testInfo.outputPath("account-address-light.png"),
    fullPage: true,
  });
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await page.screenshot({
    path: testInfo.outputPath("account-address-dark.png"),
    fullPage: true,
  });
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


test("guest checkout redirects to sign-in instead of accepting an anonymous order", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\\/login(?:[/?#]|$)/);
  await expect(page.getByRole("heading", { name: "خوش برگشتید" })).toBeVisible();
});
