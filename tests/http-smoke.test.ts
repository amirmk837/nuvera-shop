import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";

async function request(path: string): Promise<Response> {
  return fetch(new URL(path, baseUrl), {
    redirect: "manual",
    headers: { accept: "text/html" },
  });
}

test("public storefront and authentication routes render from the production server", async () => {
  for (const path of ["/", "/login", "/register", "/shop", "/cart"]) {
    const response = await request(path);
    assert.equal(response.status, 200, path + " should return HTTP 200");
    assert.match(
      response.headers.get("content-type") || "",
      /text\/html/i,
      path + " should return HTML",
    );
    await response.body?.cancel();
  }
});

test("private account and admin routes redirect anonymous requests to login", async () => {
  const paths = [
    "/account",
    "/account/profile",
    "/account/addresses",
    "/checkout",
    "/checkout/result",
    "/admin",
    "/admin/products",
    "/admin/categories",
    "/admin/roles",
    "/admin/audit",
    "/admin/shipping",
  ];

  for (const path of paths) {
    const response = await request(path);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location") || "";
      assert.match(location, /\/login(?:[/?#]|$)/, path + " should redirect to login");
      await response.body?.cancel();
      continue;
    }

    assert.equal(response.status, 200, path + " should not return a server error");
    const html = await response.text();
    assert.match(html, /http-equiv=["']refresh["']/i, path + " should use Next.js streaming redirect");
    assert.ok(html.includes("url=/login"), path + " should redirect to login");

  }
});


test("checkout quote and order creation endpoints require an authenticated customer", async () => {
  const quote = await fetch(new URL("/api/checkout/quote", baseUrl), {
    headers: { accept: "application/json" },
    redirect: "manual",
  });
  assert.equal(quote.status, 401, "anonymous quote requests must be rejected");
  assert.match(quote.headers.get("cache-control") || "", /private.*no-store/i);
  await quote.body?.cancel();

  const order = await fetch(new URL("/api/checkout/orders", baseUrl), {
    method: "POST",
    headers: {
      accept: "application/json",
      "idempotency-key": "d1e5f3b6-e9de-4f15-9e2a-2a7f2cbd4f63",
    },
    redirect: "manual",
  });
  assert.equal(order.status, 401, "anonymous order creation must be rejected");
  assert.match(order.headers.get("cache-control") || "", /private.*no-store/i);
  await order.body?.cancel();
});


test("anonymous payment requests cannot start a Zarinpal payment", async () => {
  const payment = await fetch(
    new URL("/api/checkout/orders/11111111-1111-4111-8111-111111111111/payment", baseUrl),
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "idempotency-key": "b9b79eb8-8f92-4cf1-b006-7c4bba4e0c07",
      },
      redirect: "manual",
    },
  );
  assert.equal(payment.status, 401);
  assert.match(payment.headers.get("cache-control") || "", /private.*no-store/i);
  await payment.body?.cancel();

  const callback = await fetch(
    new URL("/api/payments/zarinpal/callback?Authority=A000000000000000000000000000000000&Status=OK", baseUrl),
    { redirect: "manual" },
  );
  assert.equal(callback.status, 303, "unknown authorities must not be treated as a verified payment");
  assert.match(callback.headers.get("location") || "", /checkout\/result/);
  await callback.body?.cancel();
});
