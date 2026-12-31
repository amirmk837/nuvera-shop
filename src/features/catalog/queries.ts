import "server-only";

import { asc, count, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { category, product } from "@/lib/db/store-schema";

export async function getAdminCategories() {
  return db
    .select()
    .from(category)
    .orderBy(asc(category.sortOrder), asc(category.name));
}

export async function getActiveCategories() {
  return db
    .select()
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.sortOrder), asc(category.name));
}

export async function getAdminProducts() {
  return db
    .select({
      id: product.id,
      sku: product.sku,
      title: product.title,
      slug: product.slug,
      brand: product.brand,
      priceToman: product.priceToman,
      discountedPriceToman: product.discountedPriceToman,
      stockQuantity: product.stockQuantity,
      status: product.status,
      isFeatured: product.isFeatured,
      images: product.images,
      categoryName: category.name,
      createdAt: product.createdAt,
    })
    .from(product)
    .leftJoin(category, eq(product.categoryId, category.id))
    .orderBy(desc(product.createdAt), asc(product.title))
    .limit(100);
}

export async function getAdminProductById(id: string) {
  const [record] = await db
    .select()
    .from(product)
    .where(eq(product.id, id))
    .limit(1);

  return record ?? null;
}

export async function getAdminCatalogStats() {
  const [productsTotal, publishedTotal, draftTotal, categoriesTotal] = await Promise.all([
    db.select({ value: count() }).from(product),
    db.select({ value: count() }).from(product).where(eq(product.status, "PUBLISHED")),
    db.select({ value: count() }).from(product).where(eq(product.status, "DRAFT")),
    db.select({ value: count() }).from(category).where(eq(category.isActive, true)),
  ]);

  return {
    products: productsTotal[0]?.value ?? 0,
    published: publishedTotal[0]?.value ?? 0,
    drafts: draftTotal[0]?.value ?? 0,
    categories: categoriesTotal[0]?.value ?? 0,
  };
}
