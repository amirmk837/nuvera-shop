import { sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import {
  bigint,
  boolean,
  check,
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
    feeToman: bigint("fee_toman", { mode: "bigint" }).default(sql`0`).notNull(),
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



export type CustomerOrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED"
  | "PAYMENT_REVIEW_REQUIRED";

export type CustomerOrderPaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PAID_REVIEW";

export const customerOrder = pgTable(
  "customer_order",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    idempotencyKey: text("idempotency_key").notNull(),
    status: text("status")
      .$type<CustomerOrderStatus>()
      .default("PENDING_PAYMENT")
      .notNull(),
    paymentStatus: text("payment_status")
      .$type<CustomerOrderPaymentStatus>()
      .default("UNPAID")
      .notNull(),
    buyerName: text("buyer_name").notNull(),
    buyerEmail: text("buyer_email").notNull(),
    buyerPhone: text("buyer_phone").notNull(),
    customerAddressId: text("customer_address_id").references(
      () => customerAddress.id,
      { onDelete: "set null" },
    ),
    shippingRecipientName: text("shipping_recipient_name").notNull(),
    shippingPhone: text("shipping_phone").notNull(),
    shippingProvince: text("shipping_province").notNull(),
    shippingCity: text("shipping_city").notNull(),
    shippingAddressLine: text("shipping_address_line").notNull(),
    shippingPostalCode: text("shipping_postal_code").notNull(),
    shippingBuildingNumber: text("shipping_building_number"),
    shippingUnit: text("shipping_unit"),
    shippingDeliveryNote: text("shipping_delivery_note"),
    subtotalToman: bigint("subtotal_toman", { mode: "bigint" }).notNull(),
    shippingFeeToman: bigint("shipping_fee_toman", { mode: "bigint" }).notNull(),
    totalToman: bigint("total_toman", { mode: "bigint" }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    inventoryReleasedAt: timestamp("inventory_released_at"),
    paidAt: timestamp("paid_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("customer_order_number_unique").on(table.orderNumber),
    uniqueIndex("customer_order_user_idempotency_unique")
      .on(table.userId, table.idempotencyKey)
      .where(sql`${table.userId} IS NOT NULL`),
    index("customer_order_user_created_idx").on(table.userId, table.createdAt),
    index("customer_order_status_expires_idx").on(table.status, table.expiresAt),
    check(
      "customer_order_amounts_nonnegative",
      sql`${table.subtotalToman} >= 0 AND ${table.shippingFeeToman} >= 0 AND ${table.totalToman} >= 0`,
    ),
    check(
      "customer_order_total_matches_breakdown",
      sql`${table.totalToman} = ${table.subtotalToman} + ${table.shippingFeeToman}`,
    ),
    check(
      "customer_order_status_valid",
      sql`${table.status} IN ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'EXPIRED', 'REFUNDED', 'PAYMENT_REVIEW_REQUIRED')`,
    ),
    check(
      "customer_order_payment_status_valid",
      sql`${table.paymentStatus} IN ('UNPAID', 'PAID', 'FAILED', 'REFUNDED', 'PAID_REVIEW')`,
    ),
  ],
);

export const customerOrderItem = pgTable(
  "customer_order_item",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => customerOrder.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => product.id, {
      onDelete: "set null",
    }),
    productSku: text("product_sku").notNull(),
    productTitle: text("product_title").notNull(),
    productBrand: text("product_brand").notNull(),
    productSlug: text("product_slug").notNull(),
    productImageUrl: text("product_image_url"),
    quantity: integer("quantity").notNull(),
    unitPriceToman: bigint("unit_price_toman", { mode: "bigint" }).notNull(),
    lineTotalToman: bigint("line_total_toman", { mode: "bigint" }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("customer_order_item_order_idx").on(table.orderId),
    index("customer_order_item_product_idx").on(table.productId),
    check("customer_order_item_quantity_positive", sql`${table.quantity} > 0`),
    check(
      "customer_order_item_amounts_nonnegative",
      sql`${table.unitPriceToman} >= 0 AND ${table.lineTotalToman} >= 0`,
    ),
    check(
      "customer_order_item_total_matches_quantity",
      sql`${table.lineTotalToman} = ${table.unitPriceToman} * ${table.quantity}`,
    ),
  ],
);

export type CustomerOrder = typeof customerOrder.$inferSelect;
export type NewCustomerOrder = typeof customerOrder.$inferInsert;
export type CustomerOrderItem = typeof customerOrderItem.$inferSelect;
export type NewCustomerOrderItem = typeof customerOrderItem.$inferInsert;

export type CustomerPaymentProvider = "ZARINPAL";
export type CustomerPaymentEnvironment = "SANDBOX" | "PRODUCTION";
export type CustomerPaymentStatus =
  | "REQUESTING"
  | "PENDING"
  | "VERIFYING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "PAID_REVIEW"
  | "VERIFY_ERROR"
  | "REQUEST_UNKNOWN";

export const customerPayment = pgTable(
  "customer_payment",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => customerOrder.id, { onDelete: "restrict" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    provider: text("provider").$type<CustomerPaymentProvider>().notNull(),
    environment: text("environment").$type<CustomerPaymentEnvironment>().notNull(),
    status: text("status")
      .$type<CustomerPaymentStatus>()
      .default("REQUESTING")
      .notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    amountToman: bigint("amount_toman", { mode: "bigint" }).notNull(),
    amountRial: bigint("amount_rial", { mode: "bigint" }).notNull(),
    authority: text("authority"),
    referenceId: text("reference_id"),
    callbackStatus: text("callback_status"),
    providerCode: integer("provider_code"),
    providerMessage: text("provider_message"),
    requestedAt: timestamp("requested_at").defaultNow().notNull(),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("customer_payment_order_idempotency_unique").on(
      table.orderId,
      table.idempotencyKey,
    ),
    uniqueIndex("customer_payment_authority_unique")
      .on(table.authority)
      .where(sql`${table.authority} IS NOT NULL`),
    index("customer_payment_order_created_idx").on(table.orderId, table.createdAt),
    index("customer_payment_user_created_idx").on(table.userId, table.createdAt),
    index("customer_payment_status_created_idx").on(table.status, table.createdAt),
    check(
      "customer_payment_amounts_positive",
      sql`${table.amountToman} > 0 AND ${table.amountRial} = ${table.amountToman} * 10`,
    ),
    check(
      "customer_payment_provider_valid",
      sql`${table.provider} = 'ZARINPAL'`,
    ),
    check(
      "customer_payment_environment_valid",
      sql`${table.environment} IN ('SANDBOX', 'PRODUCTION')`,
    ),
    check(
      "customer_payment_status_valid",
      sql`${table.status} IN ('REQUESTING', 'PENDING', 'VERIFYING', 'PAID', 'FAILED', 'CANCELLED', 'PAID_REVIEW', 'VERIFY_ERROR', 'REQUEST_UNKNOWN')`,
    ),
  ],
);

export type CustomerPayment = typeof customerPayment.$inferSelect;
export type NewCustomerPayment = typeof customerPayment.$inferInsert;

export type ShippingConfig = typeof shippingConfig.$inferSelect;
export type NewShippingConfig = typeof shippingConfig.$inferInsert;
