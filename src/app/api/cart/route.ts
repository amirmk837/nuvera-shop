import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { headers } from "next/headers";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { customerCartItem, product } from "@/lib/db/store-schema";
import { user } from "@/lib/db/auth-schema";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

const cartLineSchema = z.object({
  productId: z.string().trim().min(1).max(128),
  quantity: z.number().int().min(1).max(99),
}).strict();

const replaceCartSchema = z.object({
  items: z.array(cartLineSchema).max(100),
}).strict();

type CartLine = z.infer<typeof cartLineSchema>;

function normalizeItems(items: CartLine[]) {
  const quantities = new Map<string, number>();
  for (const item of items) {
    quantities.set(
      item.productId,
      Math.min(99, (quantities.get(item.productId) ?? 0) + item.quantity),
    );
  }
  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

async function customerSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { response: Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: responseHeaders }) };
  if (session.user.role !== "customer") {
    return { response: Response.json({ error: "CUSTOMER_ACCOUNT_REQUIRED" }, { status: 403, headers: responseHeaders }) };
  }
  return { userId: session.user.id };
}

export async function GET() {
  const access = await customerSession();
  if ("response" in access) return access.response;

  const items = await db
    .select({
      productId: customerCartItem.productId,
      quantity: customerCartItem.quantity,
    })
    .from(customerCartItem)
    .where(eq(customerCartItem.userId, access.userId))
    .orderBy(customerCartItem.createdAt, customerCartItem.productId);

  return Response.json({ items }, { headers: responseHeaders });
}

export async function PUT(request: Request) {
  const access = await customerSession();
  if ("response" in access) return access.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400, headers: responseHeaders });
  }

  const parsed = replaceCartSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "INVALID_CART", issues: parsed.error.issues.map((issue) => issue.path.join(".")) },
      { status: 400, headers: responseHeaders },
    );
  }

  const requested = normalizeItems(parsed.data.items);
  const items = await db.transaction(async (tx) => {
    // Serialize cart writes with checkout so a concurrent edit cannot be
    // silently deleted after its lines were snapshotted into an order.
    await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, access.userId))
      .for("update");

    const productIds = requested.map((item) => item.productId);
    const existingProducts = productIds.length
      ? await tx.select({ id: product.id }).from(product).where(inArray(product.id, productIds))
      : [];
    const existingIds = new Set(existingProducts.map((item) => item.id));
    const accepted = requested.filter((item) => existingIds.has(item.productId));

    await tx.delete(customerCartItem).where(eq(customerCartItem.userId, access.userId));
    if (accepted.length > 0) {
      await tx.insert(customerCartItem).values(
        accepted.map((item) => ({
          id: randomUUID(),
          userId: access.userId,
          productId: item.productId,
          quantity: item.quantity,
        })),
      );
    }

    return accepted;
  });

  return Response.json({ items }, { headers: responseHeaders });
}
