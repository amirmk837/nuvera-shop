import "server-only";

import { randomUUID } from "node:crypto";
import {
  and,
  asc,
  eq,
  gte,
  inArray,
  isNull,
  lte,
  sql,
} from "drizzle-orm";

import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import {
  category,
  customerAddress,
  customerCartItem,
  customerOrder,
  customerOrderItem,
  product,
  shippingConfig,
} from "@/lib/db/store-schema";

const RESERVATION_MINUTES = 15;
const EXPIRY_BATCH_SIZE = 250;

export type OrderCreationIssue =
  | "CUSTOMER_NOT_FOUND"
  | "PROFILE_INCOMPLETE"
  | "ADDRESS_REQUIRED"
  | "SHIPPING_NOT_CONFIGURED"
  | "CART_EMPTY"
  | "PRODUCT_UNAVAILABLE"
  | "INSUFFICIENT_STOCK";

export type PendingOrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotalToman: string;
  shippingFeeToman: string;
  totalToman: string;
  expiresAt: string;
};

export type CreatePendingOrderResult =
  | { ok: true; replayed: boolean; order: PendingOrderSummary }
  | {
      ok: false;
      code: OrderCreationIssue;
      productId?: string;
      availableQuantity?: number;
    };

function finalPrice(price: bigint, discounted: bigint | null) {
  return discounted !== null && discounted > BigInt(0) && discounted < price
    ? discounted
    : price;
}

function orderSummary(order: {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotalToman: bigint;
  shippingFeeToman: bigint;
  totalToman: bigint;
  expiresAt: Date;
}): PendingOrderSummary {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotalToman: order.subtotalToman.toString(),
    shippingFeeToman: order.shippingFeeToman.toString(),
    totalToman: order.totalToman.toString(),
    expiresAt: order.expiresAt.toISOString(),
  };
}

/**
 * Release stock held by unpaid orders whose reservation window elapsed.
 * Each order is locked before its stock is restored, so concurrent workers
 * cannot release the same reservation twice.
 */
export async function expirePendingOrderReservations(now = new Date()) {
  return db.transaction(async (tx) => {
    let releasedCount = 0;

    while (true) {
      const expiredOrders = await tx
        .select({ id: customerOrder.id })
        .from(customerOrder)
        .where(
          and(
            eq(customerOrder.status, "PENDING_PAYMENT"),
            lte(customerOrder.expiresAt, now),
            isNull(customerOrder.inventoryReleasedAt),
          ),
        )
        .orderBy(asc(customerOrder.expiresAt), asc(customerOrder.id))
        .limit(EXPIRY_BATCH_SIZE)
        .for("update", { skipLocked: true });

      if (expiredOrders.length === 0) break;

      for (const expiredOrder of expiredOrders) {
        const lines = await tx
          .select({
            productId: customerOrderItem.productId,
            quantity: customerOrderItem.quantity,
          })
          .from(customerOrderItem)
          .where(eq(customerOrderItem.orderId, expiredOrder.id));

        for (const line of lines) {
          if (!line.productId) continue;
          await tx
            .update(product)
            .set({
              stockQuantity: sql`${product.stockQuantity} + ${line.quantity}`,
              updatedAt: now,
            })
            .where(eq(product.id, line.productId));
        }

        await tx
          .update(customerOrder)
          .set({
            status: "EXPIRED",
            inventoryReleasedAt: now,
            updatedAt: now,
          })
          .where(
            and(
              eq(customerOrder.id, expiredOrder.id),
              eq(customerOrder.status, "PENDING_PAYMENT"),
              isNull(customerOrder.inventoryReleasedAt),
            ),
          );
        releasedCount += 1;
      }

      if (expiredOrders.length < EXPIRY_BATCH_SIZE) break;
    }

    return releasedCount;
  });
}

/**
 * Create an unpaid order and reserve inventory in one PostgreSQL transaction.
 * The caller must enforce customer authentication and the payment-readiness
 * feature flag before invoking this function.
 */
export async function createPendingOrder(
  userId: string,
  idempotencyKey: string,
): Promise<CreatePendingOrderResult> {
  await expirePendingOrderReservations();

  return db.transaction(async (tx) => {
    // Serialize checkout attempts for one account and stabilize its profile.
    const [customer] = await tx
      .select({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        contactPhone: user.contactPhone,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1)
      .for("update");

    if (!customer) return { ok: false, code: "CUSTOMER_NOT_FOUND" };

    const [existingOrder] = await tx
      .select({
        id: customerOrder.id,
        orderNumber: customerOrder.orderNumber,
        status: customerOrder.status,
        paymentStatus: customerOrder.paymentStatus,
        subtotalToman: customerOrder.subtotalToman,
        shippingFeeToman: customerOrder.shippingFeeToman,
        totalToman: customerOrder.totalToman,
        expiresAt: customerOrder.expiresAt,
      })
      .from(customerOrder)
      .where(
        and(
          eq(customerOrder.userId, userId),
          eq(customerOrder.idempotencyKey, idempotencyKey),
        ),
      )
      .limit(1);

    if (existingOrder) {
      return { ok: true, replayed: true, order: orderSummary(existingOrder) };
    }

    if (
      !customer.firstName?.trim() ||
      !customer.lastName?.trim() ||
      !customer.contactPhone?.trim() ||
      !customer.email?.trim()
    ) {
      return { ok: false, code: "PROFILE_INCOMPLETE" };
    }

    // Cart writes use the same account-row lock in their API handlers.
    const cart = await tx
      .select({
        productId: customerCartItem.productId,
        quantity: customerCartItem.quantity,
      })
      .from(customerCartItem)
      .where(eq(customerCartItem.userId, userId))
      .orderBy(asc(customerCartItem.productId))
      .for("update");

    if (cart.length === 0) return { ok: false, code: "CART_EMPTY" };

    const [address] = await tx
      .select({
        id: customerAddress.id,
        recipientName: customerAddress.recipientName,
        phoneNumber: customerAddress.phoneNumber,
        province: customerAddress.province,
        city: customerAddress.city,
        addressLine: customerAddress.addressLine,
        postalCode: customerAddress.postalCode,
        buildingNumber: customerAddress.buildingNumber,
        unit: customerAddress.unit,
        deliveryNote: customerAddress.deliveryNote,
      })
      .from(customerAddress)
      .where(
        and(
          eq(customerAddress.userId, userId),
          eq(customerAddress.isActive, true),
          eq(customerAddress.isDefault, true),
        ),
      )
      .limit(1)
      .for("update");

    if (!address) return { ok: false, code: "ADDRESS_REQUIRED" };

    const [shipping] = await tx
      .select({
        isEnabled: shippingConfig.isEnabled,
        feeToman: shippingConfig.feeToman,
        freeShippingThresholdToman: shippingConfig.freeShippingThresholdToman,
      })
      .from(shippingConfig)
      .where(eq(shippingConfig.id, "default"))
      .limit(1);

    if (!shipping?.isEnabled) {
      return { ok: false, code: "SHIPPING_NOT_CONFIGURED" };
    }

    const productIds = cart.map((line) => line.productId);
    const productRows = await tx
      .select({
        id: product.id,
        sku: product.sku,
        title: product.title,
        slug: product.slug,
        brand: product.brand,
        priceToman: product.priceToman,
        discountedPriceToman: product.discountedPriceToman,
        stockQuantity: product.stockQuantity,
        images: product.images,
        categoryId: product.categoryId,
        status: product.status,
      })
      .from(product)
      .where(inArray(product.id, productIds))
      .orderBy(asc(product.id))
      .for("update");

    const productsById = new Map(productRows.map((row) => [row.id, row]));
    const categoryIds = Array.from(
      new Set(
        productRows
          .map((row) => row.categoryId)
          .filter((value): value is string => Boolean(value)),
      ),
    );
    const activeCategories = categoryIds.length
      ? await tx
          .select({ id: category.id })
          .from(category)
          .where(and(inArray(category.id, categoryIds), eq(category.isActive, true)))
      : [];
    const activeCategoryIds = new Set(activeCategories.map((row) => row.id));

    for (const line of cart) {
      const row = productsById.get(line.productId);
      if (
        !row ||
        row.status !== "PUBLISHED" ||
        !row.categoryId ||
        !activeCategoryIds.has(row.categoryId)
      ) {
        return {
          ok: false,
          code: "PRODUCT_UNAVAILABLE",
          productId: line.productId,
        };
      }
      if (row.stockQuantity < line.quantity) {
        return {
          ok: false,
          code: "INSUFFICIENT_STOCK",
          productId: line.productId,
          availableQuantity: row.stockQuantity,
        };
      }
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + RESERVATION_MINUTES * 60_000);
    const orderId = randomUUID();
    const orderNumber =
      "NV-" +
      now.toISOString().slice(0, 10).replaceAll("-", "") +
      "-" +
      randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();

    const snapshotItems = cart.map((line) => {
      const row = productsById.get(line.productId)!;
      const unitPriceToman = finalPrice(row.priceToman, row.discountedPriceToman);
      return {
        id: randomUUID(),
        orderId,
        productId: row.id,
        productSku: row.sku,
        productTitle: row.title,
        productBrand: row.brand,
        productSlug: row.slug,
        productImageUrl: row.images?.[0] ?? null,
        quantity: line.quantity,
        unitPriceToman,
        lineTotalToman: unitPriceToman * BigInt(line.quantity),
      };
    });

    const subtotalToman = snapshotItems.reduce(
      (total, line) => total + line.lineTotalToman,
      BigInt(0),
    );
    const freeShippingReached =
      shipping.freeShippingThresholdToman !== null &&
      subtotalToman >= shipping.freeShippingThresholdToman;
    const shippingFeeToman = freeShippingReached ? BigInt(0) : shipping.feeToman;
    const totalToman = subtotalToman + shippingFeeToman;

    const [createdOrder] = await tx
      .insert(customerOrder)
      .values({
        id: orderId,
        orderNumber,
        userId,
        idempotencyKey,
        status: "PENDING_PAYMENT",
        paymentStatus: "UNPAID",
        buyerName: customer.firstName.trim() + " " + customer.lastName.trim(),
        buyerEmail: customer.email,
        buyerPhone: customer.contactPhone,
        customerAddressId: address.id,
        shippingRecipientName: address.recipientName,
        shippingPhone: address.phoneNumber,
        shippingProvince: address.province,
        shippingCity: address.city,
        shippingAddressLine: address.addressLine,
        shippingPostalCode: address.postalCode,
        shippingBuildingNumber: address.buildingNumber,
        shippingUnit: address.unit,
        shippingDeliveryNote: address.deliveryNote,
        subtotalToman,
        shippingFeeToman,
        totalToman,
        expiresAt,
        createdAt: now,
        updatedAt: now,
      })
      .returning({
        id: customerOrder.id,
        orderNumber: customerOrder.orderNumber,
        status: customerOrder.status,
        paymentStatus: customerOrder.paymentStatus,
        subtotalToman: customerOrder.subtotalToman,
        shippingFeeToman: customerOrder.shippingFeeToman,
        totalToman: customerOrder.totalToman,
        expiresAt: customerOrder.expiresAt,
      });

    for (const line of cart) {
      const [reserved] = await tx
        .update(product)
        .set({
          stockQuantity: sql`${product.stockQuantity} - ${line.quantity}`,
          updatedAt: now,
        })
        .where(
          and(
            eq(product.id, line.productId),
            gte(product.stockQuantity, line.quantity),
          ),
        )
        .returning({ id: product.id });

      if (!reserved) {
        throw new Error("INVENTORY_RESERVATION_CONFLICT");
      }
    }

    await tx.insert(customerOrderItem).values(snapshotItems);
    await tx.delete(customerCartItem).where(eq(customerCartItem.userId, userId));

    return { ok: true, replayed: false, order: orderSummary(createdOrder) };
  });
}
