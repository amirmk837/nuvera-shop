import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { getPendingZarinpalPayment, startZarinpalPayment } from "@/features/payments/service";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };
const uuidSchema = z.string().uuid();

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

function issueStatus(code: string) {
  if (code === "ORDER_NOT_FOUND") return 404;
  if (code === "PAYMENT_PROVIDER_NOT_CONFIGURED") return 503;
  if (code === "PAYMENT_ATTEMPT_IN_PROGRESS") return 409;
  if (code === "PAYMENT_ALREADY_RECEIVED") return 409;
  if (code === "ORDER_EXPIRED") return 409;
  if (code === "ORDER_NOT_PAYABLE") return 409;
  return 409;
}

export async function POST(request: Request, context: RouteContext) {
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
  if (
    process.env.CHECKOUT_ORDER_CREATION_ENABLED !== "true" ||
    process.env.ZARINPAL_PAYMENTS_ENABLED !== "true"
  ) {
    return Response.json(
      { error: "PAYMENT_NOT_READY" },
      { status: 503, headers: responseHeaders },
    );
  }

  const idempotencyKey = uuidSchema.safeParse(
    request.headers.get("idempotency-key"),
  );
  const { orderId } = await context.params;
  if (!uuidSchema.safeParse(orderId).success || !idempotencyKey.success) {
    return Response.json(
      { error: "ORDER_ID_AND_IDEMPOTENCY_KEY_REQUIRED" },
      { status: 400, headers: responseHeaders },
    );
  }

  try {
    const result = await startZarinpalPayment(
      session.user.id,
      orderId,
      idempotencyKey.data,
    );
    if (!result.ok) {
      return Response.json(
        { error: result.code, message: result.message },
        { status: issueStatus(result.code), headers: responseHeaders },
      );
    }

    return Response.json(
      {
        paymentId: result.paymentId,
        paymentUrl: result.paymentUrl,
        replayed: result.replayed,
        expiresAt: result.expiresAt,
      },
      { status: result.replayed ? 200 : 201, headers: responseHeaders },
    );
  } catch (error) {
    console.error("[payments] Unable to start Zarinpal payment.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return Response.json(
      { error: "PAYMENT_START_FAILED" },
      { status: 500, headers: responseHeaders },
    );
  }
}


export async function GET(request: Request, context: RouteContext) {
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
  if (
    process.env.CHECKOUT_ORDER_CREATION_ENABLED !== "true" ||
    process.env.ZARINPAL_PAYMENTS_ENABLED !== "true"
  ) {
    return Response.json(
      { error: "PAYMENT_NOT_READY" },
      { status: 503, headers: responseHeaders },
    );
  }

  const { orderId } = await context.params;
  if (!uuidSchema.safeParse(orderId).success) {
    return Response.json(
      { error: "ORDER_ID_INVALID" },
      { status: 400, headers: responseHeaders },
    );
  }

  const result = await getPendingZarinpalPayment(session.user.id, orderId);
  if (!result.ok) {
    return Response.json(
      { error: result.code },
      { status: result.code === "ORDER_NOT_FOUND" ? 404 : 409, headers: responseHeaders },
    );
  }

  return Response.json(
    { paymentId: result.paymentId, paymentUrl: result.paymentUrl, replayed: true },
    { headers: responseHeaders },
  );
}
