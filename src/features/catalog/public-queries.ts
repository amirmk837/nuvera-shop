import "server-only";

import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { category, product } from "@/lib/db/store-schema";

export type PublicCatalogSort = "newest" | "price-asc" | "price-desc";

const PAGE_SIZE = 24;

export async function getPublicCategories() {
  return db
    .select({
      id: category.id,
      name: category.name,
      slug: category.slug,
      imageUrl: category.imageUrl,
      parentId: category.parentId,
    })
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.sortOrder), asc(category.name));
}

type PublicProductsInput = {
  categorySlug?: string;
  query?: string;
  sort?: PublicCatalogSort;
  page?: number;
};

export async function getPublicProducts({
  categorySlug,
  query,
  sort = "newest",
  page = 1,
}: PublicProductsInput = {}) {
  const conditions = [
    eq(product.status, "PUBLISHED"),
    eq(category.isActive, true),
  ];

  if (categorySlug) {
    conditions.push(eq(category.slug, categorySlug));
  }

  const normalizedQuery = query?.trim().slice(0, 80);
  if (normalizedQuery) {
    const pattern = `%${normalizedQuery.replace(/[\\\\%_]/g, "\\\\$&")}%`;
    const searchCondition = or(
      ilike(product.title, pattern),
      ilike(product.brand, pattern),
      ilike(product.shortDescription, pattern),
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  const where = and(...conditions);
  const currentPage = Math.max(1, Math.min(999, Math.floor(page)));
  const effectivePrice = sql`coalesce(${product.discountedPriceToman}, ${product.priceToman})`;
  const orderBy =
    sort === "price-asc"
      ? [asc(effectivePrice), desc(product.createdAt)]
      : sort === "price-desc"
        ? [desc(effectivePrice), desc(product.createdAt)]
        : [desc(product.isFeatured), desc(product.createdAt), asc(product.title)];

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: product.id,
        title: product.title,
        slug: product.slug,
        brand: product.brand,
        shortDescription: product.shortDescription,
        priceToman: product.priceToman,
        discountedPriceToman: product.discountedPriceToman,
        stockQuantity: product.stockQuantity,
        images: product.images,
        isFeatured: product.isFeatured,
        categoryName: category.name,
        categorySlug: category.slug,
      })
      .from(product)
      .innerJoin(category, eq(product.categoryId, category.id))
      .where(where)
      .orderBy(...orderBy)
      .limit(PAGE_SIZE)
      .offset((currentPage - 1) * PAGE_SIZE),
    db
      .select({ value: count() })
      .from(product)
      .innerJoin(category, eq(product.categoryId, category.id))
      .where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;

  return {
    items,
    total,
    page: currentPage,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getPublicProductBySlug(slug: string) {
  const [record] = await db
    .select({
      id: product.id,
      title: product.title,
      slug: product.slug,
      brand: product.brand,
      shortDescription: product.shortDescription,
      description: product.description,
      priceToman: product.priceToman,
      discountedPriceToman: product.discountedPriceToman,
      stockQuantity: product.stockQuantity,
      images: product.images,
      specifications: product.specifications,
      isFeatured: product.isFeatured,
      categoryName: category.name,
      categorySlug: category.slug,
    })
    .from(product)
    .innerJoin(category, eq(product.categoryId, category.id))
    .where(
      and(
        eq(product.slug, slug),
        eq(product.status, "PUBLISHED"),
        eq(category.isActive, true),
      ),
    )
    .limit(1);

  return record ?? null;
}
