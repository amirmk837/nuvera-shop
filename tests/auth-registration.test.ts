import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeIranianMobile,
  registrationDetailsSchema,
} from "../src/features/auth/registration-validation";

test("Iranian mobile numbers are normalized to E.164", () => {
  assert.equal(normalizeIranianMobile("09123456789"), "+989123456789");
  assert.equal(normalizeIranianMobile("۰۹۱۲۳۴۵۶۷۸۹"), "+989123456789");
  assert.equal(normalizeIranianMobile("+989123456789"), "+989123456789");
  assert.equal(normalizeIranianMobile("989123456789"), "+989123456789");
});

test("invalid and non-Iranian mobile numbers are rejected", () => {
  assert.equal(normalizeIranianMobile("0912345678"), null);
  assert.equal(normalizeIranianMobile("02112345678"), null);
  assert.equal(normalizeIranianMobile("1234567890"), null);
});

test("registration details require first name, last name and a valid mobile", () => {
  const parsed = registrationDetailsSchema.safeParse({
    firstName: "امیر",
    lastName: "کاظمی",
    contactPhone: "۰۹۱۲۳۴۵۶۷۸۹",
  });

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.contactPhone, "+989123456789");
  }

  assert.equal(
    registrationDetailsSchema.safeParse({
      firstName: "امیر",
      lastName: "",
      contactPhone: "09123456789",
    }).success,
    false,
  );
});
