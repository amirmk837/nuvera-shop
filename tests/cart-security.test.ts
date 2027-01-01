import test from "node:test";
import assert from "node:assert/strict";

import { isSameOriginMutation } from "../src/features/cart/security";

const targetUrl = "https://shop.example.test/api/cart/items";
const trustedOrigin = "https://shop.example.test";

test("same-origin Origin is accepted", () => {
  const request = new Request(targetUrl, {
    method: "POST",
    headers: {
      origin: trustedOrigin,
      "sec-fetch-site": "same-origin",
    },
  });
  assert.equal(isSameOriginMutation(request, trustedOrigin), true);
});

test("cross-origin Origin is rejected", () => {
  const request = new Request(targetUrl, {
    method: "POST",
    headers: {
      origin: "https://attacker.example",
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(isSameOriginMutation(request, trustedOrigin), false);
});

test("same-origin Referer is accepted when Origin is absent", () => {
  const request = new Request(targetUrl, {
    method: "PATCH",
    headers: {
      referer: "https://shop.example.test/cart",
      "sec-fetch-site": "same-origin",
    },
  });
  assert.equal(isSameOriginMutation(request, trustedOrigin), true);
});

test("cross-origin Referer is rejected when Origin is absent", () => {
  const request = new Request(targetUrl, {
    method: "DELETE",
    headers: {
      referer: "https://attacker.example/page",
    },
  });
  assert.equal(isSameOriginMutation(request, trustedOrigin), false);
});

test("Fetch Metadata rejects a cross-site request even with a forged same-origin Origin", () => {
  const request = new Request(targetUrl, {
    method: "POST",
    headers: {
      origin: trustedOrigin,
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(isSameOriginMutation(request, trustedOrigin), false);
});

test("same-origin fetch without Origin or Referer remains usable", () => {
  const request = new Request(targetUrl, { method: "POST" });
  assert.equal(isSameOriginMutation(request, trustedOrigin), true);
});

test("misconfigured application URL fails closed", () => {
  const request = new Request(targetUrl, {
    method: "POST",
    headers: { origin: trustedOrigin },
  });
  assert.equal(isSameOriginMutation(request, "not a URL"), false);
});
