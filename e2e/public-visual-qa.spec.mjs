import { test, expect } from "@playwright/test";

const routes = [
  { path: "/", name: "homepage" },
  { path: "/login", name: "login" },
  { path: "/shop", name: "shop" },
  { path: "/cart", name: "cart" },
];

test("public storefront routes render in light and dark themes without horizontal overflow", async ({ page }, testInfo) => {
  await page.addInitScript(() => localStorage.setItem("theme", "light"));

  for (const route of routes) {
    const response = await page.goto(route.path);
    expect(response?.status(), route.path + " should return HTTP 200").toBe(200);
    await expect(page.locator("body")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));

    await expect(page.getByRole("button", { name: "فعال کردن تم تاریک" })).toBeVisible();
    const lightOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(lightOverflow, route.path + " should not overflow in the light theme").toBe(false);

    await page.screenshot({
      path: testInfo.outputPath(route.name + "-light.png"),
      fullPage: true,
    });

    await page.getByRole("button", { name: "فعال کردن تم تاریک" }).click();
    await expect(page.getByRole("button", { name: "فعال کردن تم روشن" })).toBeVisible();
    await expect
      .poll(() => page.locator("html").evaluate((element) => element.classList.contains("dark")))
      .toBe(true);

    const darkOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(darkOverflow, route.path + " should not overflow in the dark theme").toBe(false);
    await page.screenshot({
      path: testInfo.outputPath(route.name + "-dark.png"),
      fullPage: true,
    });

    // Reset through the site's own theme control before navigating to the next route.
    await page.getByRole("button", { name: "فعال کردن تم روشن" }).click();
    await expect(page.getByRole("button", { name: "فعال کردن تم تاریک" })).toBeVisible();
  }
});
