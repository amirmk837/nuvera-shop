import { sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export const category = pgTable(
  "category",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    parentId: text("parent_id").references(
      (): AnyPgColumn => category.id,
      { onDelete: "restrict" },
    ),
    sortOrder: integer("sort_order").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("category_slug_unique").on(table.slug),
    index("category_parent_sort_idx").on(table.parentId, table.sortOrder),
    index("category_active_sort_idx").on(table.isActive, table.sortOrder),
  ],
);

export const product = pgTable(
  "product",
  {
    id: text("id").primaryKey(),
    sku: text("sku").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    brand: text("brand").notNull(),
    shortDescription: text("short_description"),
    description: text("description"),
    priceToman: bigint("price_toman", { mode: "bigint" }).notNull(),
    discountedPriceToman: bigint("discounted_price_toman", { mode: "bigint" }),
    stockQuantity: integer("stock_quantity").default(0).notNull(),
    images: text("images").array(),
    specifications: jsonb("specifications").$type<Record<string, string | number | boolean>>(),
    categoryId: text("category_id").references(() => category.id, { onDelete: "set null" }),
    status: text("status").$type<ProductStatus>().default("DRAFT").notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("product_sku_unique").on(table.sku),
    uniqueIndex("product_slug_unique").on(table.slug),
    index("product_category_status_idx").on(table.categoryId, table.status),
    index("product_status_created_idx").on(table.status, table.createdAt),
  ],
);

export const customerAddress = pgTable(
  "customer_address",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    recipientName: text("recipient_name").notNull(),
    phoneNumber: text("phone_number").notNull(),
    province: text("province").notNull(),
    city: text("city").notNull(),
    addressLine: text("address_line").notNull(),
    postalCode: text("postal_code").notNull(),
    buildingNumber: text("building_number"),
    unit: text("unit"),
    deliveryNote: text("delivery_note"),
    isDefault: boolean("is_default").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("customer_address_user_idx").on(table.userId),
    index("customer_address_user_created_idx").on(table.userId, table.createdAt),
    uniqueIndex("customer_address_active_user_unique").on(table.userId).where(sql`${table.isActive} = true`),
  ],
);


export const customerCartItem = pgTable(
  "customer_cart_item",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("customer_cart_item_user_product_unique").on(
      table.userId,
      table.productId,
    ),
    index("customer_cart_item_user_updated_idx").on(
      table.userId,
      table.updatedAt,
    ),
    index("customer_cart_item_product_idx").on(table.productId),
  ],
);

export const customerCartMerge = pgTable(
  "customer_cart_merge",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mergeKey: text("merge_key").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("customer_cart_merge_user_key_unique").on(
      table.userId,
      table.mergeKey,
    ),
    index("customer_cart_merge_created_idx").on(table.createdAt),
  ],
);


export const shippingConfig = pgTable(
  "shipping_config",
  {
    id: text("id").primaryKey(),
    isEnabled: boolean("is_enabled").default(false).notNull(),
    feeToman: bigint("fee_toman", { mode: "bigint" }).default(BigInt(0)).notNull(),
    freeShippingThresholdToman: bigint("free_shipping_threshold_toman", { mode: "bigint" }),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("shipping_config_enabled_idx").on(table.isEnabled),
    index("shipping_config_updated_idx").on(table.updatedAt),
  ],
);

export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;
export type Product = typeof product.$inferSelect;
export type NewProduct = typeof product.$inferInsert;
export type CustomerAddress = typeof customerAddress.$inferSelect;
export type NewCustomerAddress = typeof customerAddress.$inferInsert;

export type CustomerCartItem = typeof customerCartItem.$inferSelect;
export type NewCustomerCartItem = typeof customerCartItem.$inferInsert;
export type CustomerCartMerge = typeof customerCartMerge.$inferSelect;
export type NewCustomerCartMerge = typeof customerCartMerge.$inferInsert;

export type ShippingConfig = typeof shippingConfig.$inferSelect;
export type NewShippingConfig = typeof shippingConfig.$inferInsert;
