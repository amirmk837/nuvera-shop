import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { customerAddress, customerCartItem, category, product, shippingConfig } from "@/lib/db/store-schema";
import { user } from "@/lib/db/auth-schema";
import { expirePendingOrderReservations } from "@/features/orders/service";

export type CheckoutIssue =
  | "CART_EMPTY"
  | "PROFILE_INCOMPLETE"
  | "ADDRESS_REQUIRED"
  | "SHIPPING_NOT_CONFIGURED"
  | "PRODUCT_UNAVAILABLE"
  | "INSUFFICIENT_STOCK";

export type CheckoutQuoteItem = {
  productId: string;
  quantity: number;
  title: string | null;
  brand: string | null;
  slug: string | null;
  image: string | null;
  unitPriceToman: string | null;
  lineTotalToman: string | null;
  availableQuantity: number | null;
  issue: "PRODUCT_UNAVAILABLE" | "INSUFFICIENT_STOCK" | null;
};

const finalPrice = (price: bigint, discounted: bigint | null) =>
  discounted !== null && discounted > BigInt(0) && discounted < price ? discounted : price;

export async function getCheckoutQuote(userId: string) {
  // Expired unpaid holds are released before the storefront recalculates availability.
  await expirePendingOrderReservations();

  const [customer, address, config, cart] = await Promise.all([
    db
      .select({
        firstName: user.firstName,
        lastName: user.lastName,
        contactPhone: user.contactPhone,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1),
    db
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
      .limit(1),
    db
      .select({
        isEnabled: shippingConfig.isEnabled,
        feeToman: shippingConfig.feeToman,
        freeShippingThresholdToman: shippingConfig.freeShippingThresholdToman,
      })
      .from(shippingConfig)
      .where(eq(shippingConfig.id, "default"))
      .limit(1),
    db
      .select({
        productId: customerCartItem.productId,
        quantity: customerCartItem.quantity,
      })
      .from(customerCartItem)
      .where(eq(customerCartItem.userId, userId))
      .orderBy(customerCartItem.createdAt, customerCartItem.productId),
  ]);

  const customerRecord = customer[0] ?? null;
  const addressRecord = address[0] ?? null;
  const shipping = config[0] ?? null;
  const profileComplete = Boolean(
    customerRecord?.firstName?.trim() &&
    customerRecord.lastName?.trim() &&
    customerRecord.contactPhone?.trim(),
  );
  const productIds = cart.map((line) => line.productId);
  const productRecords = productIds.length
    ? await db
        .select({
          id: product.id,
          title: product.title,
          slug: product.slug,
          brand: product.brand,
          priceToman: product.priceToman,
          discountedPriceToman: product.discountedPriceToman,
          stockQuantity: product.stockQuantity,
          images: product.images,
          status: product.status,
          categoryIsActive: category.isActive,
        })
        .from(product)
        .leftJoin(category, eq(product.categoryId, category.id))
        .where(inArray(product.id, productIds))
    : [];
  const productsById = new Map(productRecords.map((record) => [record.id, record]));

  let subtotalToman = BigInt(0);
  const items: CheckoutQuoteItem[] = cart.map((line) => {
    const record = productsById.get(line.productId);
    if (!record || record.status !== "PUBLISHED" || record.categoryIsActive !== true) {
      return {
        productId: line.productId,
        quantity: line.quantity,
        title: record?.title ?? null,
        brand: record?.brand ?? null,
        slug: record?.slug ?? null,
        image: record?.images?.[0] ?? null,
        unitPriceToman: null,
        lineTotalToman: null,
        availableQuantity: record?.stockQuantity ?? 0,
        issue: "PRODUCT_UNAVAILABLE",
      };
    }

    const unitPrice = finalPrice(record.priceToman, record.discountedPriceToman);
    const lineTotal = unitPrice * BigInt(line.quantity);
    subtotalToman += lineTotal;
    const issue = record.stockQuantity < line.quantity ? "INSUFFICIENT_STOCK" : null;

    return {
      productId: line.productId,
      quantity: line.quantity,
      title: record.title,
      brand: record.brand,
      slug: record.slug,
      image: record.images?.[0] ?? null,
      unitPriceToman: unitPrice.toString(),
      lineTotalToman: lineTotal.toString(),
      availableQuantity: record.stockQuantity,
      issue,
    };
  });

  const shippingConfigured = Boolean(shipping?.isEnabled);
  const freeShippingReached = Boolean(
    shippingConfigured &&
    shipping?.freeShippingThresholdToman !== null &&
    shipping?.freeShippingThresholdToman !== undefined &&
    subtotalToman >= shipping.freeShippingThresholdToman,
  );
  const shippingFeeToman = shippingConfigured
    ? freeShippingReached
      ? BigInt(0)
      : shipping?.feeToman ?? BigInt(0)
    : null;
  const totalToman =
    shippingFeeToman === null ? null : subtotalToman + shippingFeeToman;

  const issues: CheckoutIssue[] = [];
  if (cart.length === 0) issues.push("CART_EMPTY");
  if (!profileComplete) issues.push("PROFILE_INCOMPLETE");
  if (!addressRecord) issues.push("ADDRESS_REQUIRED");
  if (!shippingConfigured) issues.push("SHIPPING_NOT_CONFIGURED");
  if (items.some((item) => item.issue === "PRODUCT_UNAVAILABLE")) {
    issues.push("PRODUCT_UNAVAILABLE");
  }
  if (items.some((item) => item.issue === "INSUFFICIENT_STOCK")) {
    issues.push("INSUFFICIENT_STOCK");
  }

  return {
    canProceed: issues.length === 0,
    issues,
    customer: customerRecord
      ? {
          firstName: customerRecord.firstName,
          lastName: customerRecord.lastName,
          contactPhone: customerRecord.contactPhone,
          email: customerRecord.email,
        }
      : null,
    address: addressRecord,
    items,
    subtotalToman: subtotalToman.toString(),
    shippingFeeToman: shippingFeeToman?.toString() ?? null,
    totalToman: totalToman?.toString() ?? null,
    freeShippingReached,
    shippingConfigured,
  };
}
