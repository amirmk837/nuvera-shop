import "server-only";

import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  category,
  customerCart,
  customerCartItem,
  product,
} from "@/lib/db/store-schema";

export class CartServiceError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = "CartServiceError";
  }
}

export async function getCustomerCartItems(userId: string) {
  return db
    .select({
      productId: customerCartItem.productId,
      quantity: customerCartItem.quantity,
    })
    .from(customerCartItem)
    .innerJoin(customerCart, eq(customerCartItem.cartId, customerCart.id))
    .where(eq(customerCart.userId, userId))
    .orderBy(asc(customerCartItem.createdAt));
}

function validateQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new CartServiceError(
      "INVALID_QUANTITY",
      "تعداد انتخاب‌شده معتبر نیست.",
      400,
    );
  }
}

export async function addCartItem(
  userId: string,
  productId: string,
  quantity: number,
) {
  validateQuantity(quantity);

  await db.transaction(async (tx) => {
    await tx
      .insert(customerCart)
      .values({ id: randomUUID(), userId })
      .onConflictDoNothing({ target: customerCart.userId });

    const [cart] = await tx
      .select({ id: customerCart.id })
      .from(customerCart)
      .where(eq(customerCart.userId, userId))
      .for("update");

    if (!cart) {
      throw new CartServiceError(
        "CART_UNAVAILABLE",
        "سبد خرید حساب شما در دسترس نیست.",
        500,
      );
    }

    const [targetProduct] = await tx
      .select({
        id: product.id,
        status: product.status,
        stockQuantity: product.stockQuantity,
        categoryId: product.categoryId,
      })
      .from(product)
      .where(eq(product.id, productId))
      .for("update");

    if (
      !targetProduct ||
      targetProduct.status !== "PUBLISHED" ||
      !targetProduct.categoryId
    ) {
      throw new CartServiceError(
        "PRODUCT_UNAVAILABLE",
        "این محصول اکنون برای خرید در دسترس نیست.",
        404,
      );
    }

    const [targetCategory] = await tx
      .select({ isActive: category.isActive })
      .from(category)
      .where(eq(category.id, targetProduct.categoryId))
      .limit(1);

    if (!targetCategory?.isActive) {
      throw new CartServiceError(
        "PRODUCT_UNAVAILABLE",
        "این محصول اکنون برای خرید در دسترس نیست.",
        404,
      );
    }

    if (targetProduct.stockQuantity <= 0) {
      throw new CartServiceError(
        "OUT_OF_STOCK",
        "این محصول در حال حاضر موجود نیست.",
        409,
      );
    }

    const [existing] = await tx
      .select({
        id: customerCartItem.id,
        quantity: customerCartItem.quantity,
      })
      .from(customerCartItem)
      .where(
        and(
          eq(customerCartItem.cartId, cart.id),
          eq(customerCartItem.productId, productId),
        ),
      )
      .for("update");

    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > 99) {
      throw new CartServiceError(
        "QUANTITY_LIMIT_EXCEEDED",
        "حداکثر تعداد مجاز برای هر محصول ۹۹ عدد است.",
        400,
      );
    }
    if (nextQuantity > targetProduct.stockQuantity) {
      throw new CartServiceError(
        "QUANTITY_EXCEEDS_STOCK",
        "تعداد انتخاب‌شده از موجودی فعلی بیشتر است.",
        409,
      );
    }

    if (existing) {
      await tx
        .update(customerCartItem)
        .set({ quantity: nextQuantity, updatedAt: new Date() })
        .where(eq(customerCartItem.id, existing.id));
    } else {
      await tx.insert(customerCartItem).values({
        id: randomUUID(),
        cartId: cart.id,
        productId,
        quantity: nextQuantity,
      });
    }

    await tx
      .update(customerCart)
      .set({ updatedAt: new Date() })
      .where(eq(customerCart.id, cart.id));
  });
}

export async function setCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
) {
  validateQuantity(quantity);

  await db.transaction(async (tx) => {
    const [cart] = await tx
      .select({ id: customerCart.id })
      .from(customerCart)
      .where(eq(customerCart.userId, userId))
      .for("update");

    if (!cart) {
      throw new CartServiceError(
        "CART_ITEM_NOT_FOUND",
        "این محصول در سبد خرید شما وجود ندارد.",
        404,
      );
    }

    const [existing] = await tx
      .select({ id: customerCartItem.id })
      .from(customerCartItem)
      .where(
        and(
          eq(customerCartItem.cartId, cart.id),
          eq(customerCartItem.productId, productId),
        ),
      )
      .for("update");

    if (!existing) {
      throw new CartServiceError(
        "CART_ITEM_NOT_FOUND",
        "این محصول در سبد خرید شما وجود ندارد.",
        404,
      );
    }

    const [targetProduct] = await tx
      .select({
        id: product.id,
        status: product.status,
        stockQuantity: product.stockQuantity,
        categoryId: product.categoryId,
      })
      .from(product)
      .where(eq(product.id, productId))
      .for("update");

    if (
      !targetProduct ||
      targetProduct.status !== "PUBLISHED" ||
      !targetProduct.categoryId
    ) {
      throw new CartServiceError(
        "PRODUCT_UNAVAILABLE",
        "این محصول دیگر برای خرید در دسترس نیست؛ آن را از سبد حذف کنید.",
        409,
      );
    }

    const [targetCategory] = await tx
      .select({ isActive: category.isActive })
      .from(category)
      .where(eq(category.id, targetProduct.categoryId))
      .limit(1);

    if (!targetCategory?.isActive) {
      throw new CartServiceError(
        "PRODUCT_UNAVAILABLE",
        "این محصول دیگر برای خرید در دسترس نیست؛ آن را از سبد حذف کنید.",
        409,
      );
    }

    if (targetProduct.stockQuantity <= 0 || quantity > targetProduct.stockQuantity) {
      throw new CartServiceError(
        "QUANTITY_EXCEEDS_STOCK",
        "تعداد انتخاب‌شده از موجودی فعلی بیشتر است.",
        409,
      );
    }

    await tx
      .update(customerCartItem)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(customerCartItem.id, existing.id));

    await tx
      .update(customerCart)
      .set({ updatedAt: new Date() })
      .where(eq(customerCart.id, cart.id));
  });
}

export async function removeCartItem(userId: string, productId: string) {
  await db.transaction(async (tx) => {
    const [cart] = await tx
      .select({ id: customerCart.id })
      .from(customerCart)
      .where(eq(customerCart.userId, userId))
      .for("update");

    if (!cart) return;

    await tx
      .delete(customerCartItem)
      .where(
        and(
          eq(customerCartItem.cartId, cart.id),
          eq(customerCartItem.productId, productId),
        ),
      );

    await tx
      .update(customerCart)
      .set({ updatedAt: new Date() })
      .where(eq(customerCart.id, cart.id));
  });
}

export async function clearCustomerCart(userId: string) {
  await db.transaction(async (tx) => {
    const [cart] = await tx
      .select({ id: customerCart.id })
      .from(customerCart)
      .where(eq(customerCart.userId, userId))
      .for("update");

    if (!cart) return;

    await tx
      .delete(customerCartItem)
      .where(eq(customerCartItem.cartId, cart.id));

    await tx
      .update(customerCart)
      .set({ updatedAt: new Date() })
      .where(eq(customerCart.id, cart.id));
  });
}
