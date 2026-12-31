import test from "node:test";
import assert from "node:assert/strict";

import { categoryFormSchema, isSafeImageUrl, productFormSchema } from "../src/features/catalog/validation";

const validProduct = {
  title: "سرم آبرسان",
  slug: "hydrating-serum",
  sku: "NV-SERUM-001",
  brand: "Nuvera Lab",
  categoryId: "category-1",
  shortDescription: "آبرسان روزانه",
  description: "توضیحات کامل محصول",
  priceToman: "۲۵۰۰۰۰",
  discountedPriceToman: "۲۰۰۰۰۰",
  stockQuantity: "۱۲",
  images: "/products/serum.webp",
  status: "PUBLISHED",
  isFeatured: true,
};

test("product validation converts Persian digits to exact toman BigInt values", () => {
  const parsed = productFormSchema.safeParse(validProduct);
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.priceToman, BigInt("250000"));
  assert.equal(parsed.data.discountedPriceToman, BigInt("200000"));
  assert.equal(parsed.data.stockQuantity, 12);
});

test("product validation rejects discounts greater than or equal to list price", () => {
  const parsed = productFormSchema.safeParse({
    ...validProduct,
    discountedPriceToman: "۲۵۰۰۰۰",
  });
  assert.equal(parsed.success, false);
});

test("published products need a category and at least one safe image", () => {
  const noCategory = productFormSchema.safeParse({ ...validProduct, categoryId: "" });
  const noImage = productFormSchema.safeParse({ ...validProduct, images: "" });
  assert.equal(noCategory.success, false);
  assert.equal(noImage.success, false);
});

test("image URLs only allow local paths or HTTPS URLs", () => {
  assert.equal(isSafeImageUrl("/products/serum.webp"), true);
  assert.equal(isSafeImageUrl("https://cdn.example.com/serum.webp"), true);
  assert.equal(isSafeImageUrl("http://cdn.example.com/serum.webp"), false);
  assert.equal(isSafeImageUrl("//cdn.example.com/serum.webp"), false);
  assert.equal(isSafeImageUrl("javascript:alert(1)"), false);
});

test("category validation accepts Persian slugs and normalized numeric sort order", () => {
  const parsed = categoryFormSchema.safeParse({
    name: "مراقبت پوست",
    slug: "مراقبت-پوست",
    description: "",
    imageUrl: "",
    parentId: "",
    sortOrder: "۳",
  });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.sortOrder, 3);
  assert.equal(parsed.data.imageUrl, null);
});
