import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { createPendingOrder } from "@/features/orders/service";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };
const idempotencySchema = z.string().uuid();

function issueStatus(code: string) {
  if (code === "CUSTOMER_NOT_FOUND") return 404;
  if (code === "SHIPPING_NOT_CONFIGURED") return 503;
  if (code === "PROFILE_INCOMPLETE" || code === "ADDRESS_REQUIRED") return 422;
  return 409;
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json(
      { error: "AUTH_REQUIRED" },
      { status: 401, headers: responseHeaders },
    );
  }
  if (session.user.role !== "customer") {
    return Response.json(
      { error: "CUSTOMER_ACCOUNT_REQUIRED" },
      { status: 403, headers: responseHeaders },
    );
  }

  if (process.env.CHECKOUT_ORDER_CREATION_ENABLED !== "true") {
    return Response.json(
      { error: "CHECKOUT_NOT_READY" },
      { status: 503, headers: responseHeaders },
    );
  }

  const idempotencyKey = idempotencySchema.safeParse(
    request.headers.get("idempotency-key"),
  );
  if (!idempotencyKey.success) {
    return Response.json(
      { error: "IDEMPOTENCY_KEY_REQUIRED" },
      { status: 400, headers: responseHeaders },
    );
  }

  try {
    const result = await createPendingOrder(
      session.user.id,
      idempotencyKey.data,
    );

    if (!result.ok) {
      return Response.json(
        {
          error: result.code,
          ...(result.productId ? { productId: result.productId } : {}),
          ...(result.availableQuantity !== undefined
            ? { availableQuantity: result.availableQuantity }
            : {}),
        },
        { status: issueStatus(result.code), headers: responseHeaders },
      );
    }

    return Response.json(
      {
        order: result.order,
        replayed: result.replayed,
        payment: { status: "NOT_CONFIGURED" },
      },
      { status: result.replayed ? 200 : 201, headers: responseHeaders },
    );
  } catch (error) {
    console.error("[checkout] Pending order creation failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return Response.json(
      { error: "ORDER_CREATION_FAILED" },
      { status: 500, headers: responseHeaders },
    );
  }
}
