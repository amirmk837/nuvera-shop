import { randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { headers } from "next/headers";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { user } from "@/lib/db/auth-schema";
import {
  category,
  customerCartItem,
  customerCartMerge,
  product,
} from "@/lib/db/store-schema";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

const mergeCartSchema = z.object({
  mergeKey: z.string().uuid(),
  items: z.array(
    z.object({
      productId: z.string().trim().min(1).max(128),
      quantity: z.number().int().min(1).max(99),
    }).strict(),
  ).max(100),
}).strict();

async function customerSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { response: Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: responseHeaders }) };
  if (session.user.role !== "customer") {
    return { response: Response.json({ error: "CUSTOMER_ACCOUNT_REQUIRED" }, { status: 403, headers: responseHeaders }) };
  }
  return { userId: session.user.id };
}

export async function POST(request: Request) {
  const access = await customerSession();
  if ("response" in access) return access.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400, headers: responseHeaders });
  }

  const parsed = mergeCartSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "INVALID_CART", issues: parsed.error.issues.map((issue) => issue.path.join(".")) },
      { status: 400, headers: responseHeaders },
    );
  }

  const requested = Array.from(
    parsed.data.items.reduce((map, item) => {
      map.set(item.productId, Math.min(99, (map.get(item.productId) ?? 0) + item.quantity));
      return map;
    }, new Map<string, number>()),
    ([productId, quantity]) => ({ productId, quantity }),
  );

  const items = await db.transaction(async (tx) => {
    // Share the account-level checkout lock with cart replacement and order creation.
    await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, access.userId))
      .for("update");

    const [claim] = await tx
      .insert(customerCartMerge)
      .values({
        id: randomUUID(),
        userId: access.userId,
        mergeKey: parsed.data.mergeKey,
      })
      .onConflictDoNothing({
        target: [customerCartMerge.userId, customerCartMerge.mergeKey],
      })
      .returning({ id: customerCartMerge.id });

    if (claim && requested.length > 0) {
      const productIds = requested.map((item) => item.productId);
      const availableProducts = await tx
        .select({ id: product.id })
        .from(product)
        .innerJoin(category, eq(product.categoryId, category.id))
        .where(
          and(
            inArray(product.id, productIds),
            eq(product.status, "PUBLISHED"),
            eq(category.isActive, true),
          ),
        );
      const availableIds = new Set(availableProducts.map((item) => item.id));
      const accepted = requested.filter((item) => availableIds.has(item.productId));

      if (accepted.length > 0) {
        await tx
          .insert(customerCartItem)
          .values(
            accepted.map((item) => ({
              id: randomUUID(),
              userId: access.userId,
              productId: item.productId,
              quantity: item.quantity,
            })),
          )
          .onConflictDoUpdate({
            target: [customerCartItem.userId, customerCartItem.productId],
            set: {
              quantity: sql`LEAST(${customerCartItem.quantity} + EXCLUDED.quantity, 99)`,
              updatedAt: new Date(),
            },
          });
      }
    }

    return tx
      .select({
        productId: customerCartItem.productId,
        quantity: customerCartItem.quantity,
      })
      .from(customerCartItem)
      .where(eq(customerCartItem.userId, access.userId))
      .orderBy(customerCartItem.createdAt, customerCartItem.productId);
  });

  return Response.json({ items }, { headers: responseHeaders });
}
