import test from "node:test";
import assert from "node:assert/strict";

import {
  addCartItemSchema,
  removeCartItemSchema,
  updateCartItemQuantitySchema,
} from "../src/features/cart/validation";

test("cart add accepts an optional quantity within the 1–99 bounds", () => {
  assert.equal(addCartItemSchema.safeParse({ productId: "product-1" }).success, true);
  assert.equal(addCartItemSchema.safeParse({ productId: " product-1 ", quantity: 99 }).success, true);
  assert.equal(addCartItemSchema.safeParse({ productId: "product-1", quantity: 100 }).success, false);
  assert.equal(addCartItemSchema.safeParse({ productId: "product-1", quantity: 1.5 }).success, false);
  assert.equal(addCartItemSchema.safeParse({ productId: "product-1", extra: true }).success, false);
});

test("cart quantity updates reject zero, negative and fractional quantities", () => {
  for (const quantity of [0, -1, 1.2, 100]) {
    assert.equal(
      updateCartItemQuantitySchema.safeParse({ productId: "product-1", quantity }).success,
      false,
    );
  }
  assert.equal(
    updateCartItemQuantitySchema.safeParse({ productId: "product-1", quantity: 1 }).success,
    true,
  );
});

test("cart removal requires a bounded non-empty product identifier", () => {
  assert.equal(removeCartItemSchema.safeParse({ productId: "product-1" }).success, true);
  assert.equal(removeCartItemSchema.safeParse({ productId: " " }).success, false);
  assert.equal(removeCartItemSchema.safeParse({ productId: "x".repeat(129) }).success, false);
});
