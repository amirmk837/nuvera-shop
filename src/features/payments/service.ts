import "server-only";

import { randomUUID } from "node:crypto";
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
} from "drizzle-orm";

import { db } from "@/lib/db";
import {
  customerOrder,
  customerPayment,
} from "@/lib/db/store-schema";
import {
  getZarinpalPaymentUrl,
  getZarinpalConfig,
  requestZarinpalPayment,
  verifyZarinpalPayment,
} from "@/features/payments/zarinpal-client";

export type StartPaymentIssue =
  | "ORDER_NOT_FOUND"
  | "ORDER_NOT_PAYABLE"
  | "ORDER_EXPIRED"
  | "PAYMENT_ALREADY_RECEIVED"
  | "PAYMENT_ATTEMPT_IN_PROGRESS"
  | "PAYMENT_REQUEST_UNKNOWN"
  | "IDEMPOTENCY_KEY_REUSED"
  | "PAYMENT_PROVIDER_NOT_CONFIGURED"
  | "PAYMENT_PROVIDER_ERROR";

export type StartZarinpalPaymentResult =
  | {
      ok: true;
      replayed: boolean;
      paymentId: string;
      paymentUrl: string;
      expiresAt: string;
    }
  | { ok: false; code: StartPaymentIssue; message?: string };

export type ZarinpalCallbackResult = {
  orderId: string | null;
  status:
    | "PAID"
    | "PAID_REVIEW"
    | "CANCELLED"
    | "VERIFY_ERROR"
    | "VERIFY_PENDING"
    | "NOT_FOUND";
};

export type ResumeZarinpalPaymentResult =
  | { ok: true; paymentUrl: string; paymentId: string }
  | { ok: false; code: "ORDER_NOT_FOUND" | "NO_PENDING_PAYMENT" | "PAYMENT_PROVIDER_NOT_CONFIGURED" };

export async function getPendingZarinpalPayment(
  userId: string,
  orderId: string,
): Promise<ResumeZarinpalPaymentResult> {
  const [attempt] = await db
    .select({
      id: customerPayment.id,
      authority: customerPayment.authority,
      environment: customerPayment.environment,
    })
    .from(customerPayment)
    .innerJoin(customerOrder, eq(customerPayment.orderId, customerOrder.id))
    .where(
      and(
        eq(customerOrder.id, orderId),
        eq(customerOrder.userId, userId),
        eq(customerOrder.status, "PENDING_PAYMENT"),
        gt(customerOrder.expiresAt, new Date()),
        isNull(customerOrder.inventoryReleasedAt),
        eq(customerPayment.status, "PENDING"),
        isNotNull(customerPayment.authority),
      ),
    )
    .orderBy(desc(customerPayment.createdAt))
    .limit(1);

  if (!attempt?.authority) {
    const [order] = await db
      .select({ id: customerOrder.id })
      .from(customerOrder)
      .where(
        and(
          eq(customerOrder.id, orderId),
          eq(customerOrder.userId, userId),
        ),
      )
      .limit(1);
    return {
      ok: false,
      code: order ? "NO_PENDING_PAYMENT" : "ORDER_NOT_FOUND",
    };
  }

  try {
    return {
      ok: true,
      paymentId: attempt.id,
      paymentUrl: getZarinpalPaymentUrl(attempt.environment, attempt.authority),
    };
  } catch {
    return { ok: false, code: "PAYMENT_PROVIDER_NOT_CONFIGURED" };
  }
}

function safeProviderMessage(message: string) {
  return message.replace(/[\r\n\t]+/g, " ").slice(0, 240);
}

export async function startZarinpalPayment(
  userId: string,
  orderId: string,
  idempotencyKey: string,
): Promise<StartZarinpalPaymentResult> {
  let environment: "SANDBOX" | "PRODUCTION";
  try {
    environment = getZarinpalConfig().environment;
  } catch (error) {
    return {
      ok: false,
      code: "PAYMENT_PROVIDER_NOT_CONFIGURED",
      message: error instanceof Error ? error.message : undefined,
    };
  }

  const now = new Date();
  const attempt = await db.transaction(async (tx) => {
    const [order] = await tx
      .select({
        id: customerOrder.id,
        status: customerOrder.status,
        paymentStatus: customerOrder.paymentStatus,
        totalToman: customerOrder.totalToman,
        buyerName: customerOrder.buyerName,
        buyerEmail: customerOrder.buyerEmail,
        buyerPhone: customerOrder.buyerPhone,
        expiresAt: customerOrder.expiresAt,
        inventoryReleasedAt: customerOrder.inventoryReleasedAt,
      })
      .from(customerOrder)
      .where(
        and(
          eq(customerOrder.id, orderId),
          eq(customerOrder.userId, userId),
        ),
      )
      .limit(1)
      .for("update");

    if (!order) return { issue: "ORDER_NOT_FOUND" as const };
    if (
      order.status === "PAID" ||
      order.status === "PAYMENT_REVIEW_REQUIRED" ||
      order.paymentStatus === "PAID" ||
      order.paymentStatus === "PAID_REVIEW"
    ) {
      return { issue: "PAYMENT_ALREADY_RECEIVED" as const };
    }
    if (
      order.status !== "PENDING_PAYMENT" ||
      order.inventoryReleasedAt !== null
    ) {
      return { issue: "ORDER_NOT_PAYABLE" as const };
    }
    if (order.expiresAt <= now) return { issue: "ORDER_EXPIRED" as const };
    if (order.totalToman <= BigInt(0)) {
      return { issue: "ORDER_NOT_PAYABLE" as const };
    }

    const [existing] = await tx
      .select({
        id: customerPayment.id,
        status: customerPayment.status,
        authority: customerPayment.authority,
        expiresAt: customerOrder.expiresAt,
      })
      .from(customerPayment)
      .innerJoin(customerOrder, eq(customerPayment.orderId, customerOrder.id))
      .where(
        and(
          eq(customerPayment.orderId, orderId),
          eq(customerPayment.idempotencyKey, idempotencyKey),
        ),
      )
      .limit(1);

    if (existing) {
      if (existing.status === "PENDING" && existing.authority) {
        return {
          existing: true as const,
          paymentId: existing.id,
          authority: existing.authority,
          expiresAt: existing.expiresAt,
        };
      }
      if (
        existing.status === "REQUESTING" ||
        existing.status === "VERIFYING"
      ) {
        return { issue: "PAYMENT_ATTEMPT_IN_PROGRESS" as const };
      }
      if (existing.status === "REQUEST_UNKNOWN") {
        return { issue: "PAYMENT_REQUEST_UNKNOWN" as const };
      }
      if (existing.status === "PAID" || existing.status === "PAID_REVIEW") {
        return { issue: "PAYMENT_ALREADY_RECEIVED" as const };
      }
      return { issue: "IDEMPOTENCY_KEY_REUSED" as const };
    }

    // Never create a second request while the same order has an active
    // provider attempt. If the provider response was lost, that outcome must
    // be reviewed rather than blindly issuing another charge.
    const [activeAttempt] = await tx
      .select({
        id: customerPayment.id,
        status: customerPayment.status,
        authority: customerPayment.authority,
        environment: customerPayment.environment,
        createdAt: customerPayment.createdAt,
        expiresAt: customerOrder.expiresAt,
      })
      .from(customerPayment)
      .innerJoin(customerOrder, eq(customerPayment.orderId, customerOrder.id))
      .where(
        and(
          eq(customerPayment.orderId, orderId),
          inArray(customerPayment.status, [
            "REQUESTING",
            "REQUEST_UNKNOWN",
            "VERIFYING",
            "PENDING",
          ]),
        ),
      )
      .orderBy(desc(customerPayment.createdAt))
      .limit(1)
      .for("update");

    if (activeAttempt) {
      if (activeAttempt.status === "PENDING" && activeAttempt.authority) {
        return {
          existing: true as const,
          paymentId: activeAttempt.id,
          authority: activeAttempt.authority,
          expiresAt: activeAttempt.expiresAt,
        };
      }

      if (
        activeAttempt.status === "REQUESTING" &&
        activeAttempt.createdAt.getTime() <= Date.now() - 60_000
      ) {
        await tx
          .update(customerPayment)
          .set({
            status: "REQUEST_UNKNOWN",
            providerMessage: "Provider request outcome is unknown after timeout; manual reconciliation required.",
            updatedAt: new Date(),
          })
          .where(eq(customerPayment.id, activeAttempt.id));
        return { issue: "PAYMENT_REQUEST_UNKNOWN" as const };
      }

      return {
        issue:
          activeAttempt.status === "REQUEST_UNKNOWN"
            ? ("PAYMENT_REQUEST_UNKNOWN" as const)
            : ("PAYMENT_ATTEMPT_IN_PROGRESS" as const),
      };
    }

    const paymentId = randomUUID();
    await tx.insert(customerPayment).values({
      id: paymentId,
      orderId,
      userId,
      provider: "ZARINPAL",
      environment,
      status: "REQUESTING",
      idempotencyKey,
      amountToman: order.totalToman,
      amountRial: order.totalToman * BigInt(10),
      requestedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return {
      existing: false as const,
      paymentId,
      amountToman: order.totalToman,
      amountRial: order.totalToman * BigInt(10),
      buyerName: order.buyerName,
      buyerEmail: order.buyerEmail,
      buyerPhone: order.buyerPhone,
      expiresAt: order.expiresAt,
    };
  });

  if ("issue" in attempt) {
    return { ok: false, code: attempt.issue ?? "PAYMENT_PROVIDER_ERROR" };
  }

  if (attempt.existing) {
    try {
      return {
        ok: true,
        replayed: true,
        paymentId: attempt.paymentId,
        paymentUrl: getZarinpalPaymentUrl(environment, attempt.authority),
        expiresAt: attempt.expiresAt.toISOString(),
      };
    } catch (error) {
      return {
        ok: false,
        code: "PAYMENT_PROVIDER_NOT_CONFIGURED",
        message: error instanceof Error ? error.message : undefined,
      };
    }
  }

  const providerResult = await requestZarinpalPayment({
    amountRial: attempt.amountRial,
    description: "پرداخت سفارش نوورا " + orderId.slice(0, 12),
    email: attempt.buyerEmail,
    mobile: attempt.buyerPhone,
  });

  if (!providerResult.ok) {
    const requestOutcomeUnknown = providerResult.code === null;
    await db
      .update(customerPayment)
      .set({
        status: requestOutcomeUnknown ? "REQUEST_UNKNOWN" : "FAILED",
        providerCode: providerResult.code,
        providerMessage: safeProviderMessage(providerResult.message),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(customerPayment.id, attempt.paymentId),
          eq(customerPayment.status, "REQUESTING"),
        ),
      );
    return {
      ok: false,
      code: requestOutcomeUnknown
        ? "PAYMENT_REQUEST_UNKNOWN"
        : "PAYMENT_PROVIDER_ERROR",
      message: safeProviderMessage(providerResult.message),
    };
  }

  const finalized = await db.transaction(async (tx) => {
    const [order] = await tx
      .select({
        status: customerOrder.status,
        expiresAt: customerOrder.expiresAt,
        inventoryReleasedAt: customerOrder.inventoryReleasedAt,
      })
      .from(customerOrder)
      .where(eq(customerOrder.id, orderId))
      .limit(1)
      .for("update");

    const [payment] = await tx
      .select({ status: customerPayment.status })
      .from(customerPayment)
      .where(eq(customerPayment.id, attempt.paymentId))
      .limit(1)
      .for("update");

    if (!order || !payment || payment.status !== "REQUESTING") {
      return false;
    }
    if (
      order.status !== "PENDING_PAYMENT" ||
      order.inventoryReleasedAt !== null ||
      order.expiresAt <= new Date()
    ) {
      await tx
        .update(customerPayment)
        .set({
          status: "CANCELLED",
          authority: providerResult.authority,
          providerCode: providerResult.code,
          providerMessage: "Order expired before payment redirect.",
          updatedAt: new Date(),
        })
        .where(eq(customerPayment.id, attempt.paymentId));
      return false;
    }

    await tx
      .update(customerPayment)
      .set({
        status: "PENDING",
        authority: providerResult.authority,
        providerCode: providerResult.code,
        providerMessage: providerResult.message
          ? safeProviderMessage(providerResult.message)
          : null,
        updatedAt: new Date(),
      })
      .where(eq(customerPayment.id, attempt.paymentId));
    return true;
  });

  if (!finalized) return { ok: false, code: "ORDER_EXPIRED" };

  try {
    return {
      ok: true,
      replayed: false,
      paymentId: attempt.paymentId,
      paymentUrl: getZarinpalPaymentUrl(environment, providerResult.authority),
      expiresAt: attempt.expiresAt.toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      code: "PAYMENT_PROVIDER_NOT_CONFIGURED",
      message: error instanceof Error ? error.message : undefined,
    };
  }
}

/**
 * The callback is only a notification. A PAID state is written exclusively
 * after a successful server-to-server verification against the stored amount.
 */
export async function handleZarinpalCallback(
  authority: string,
  callbackStatus: string,
): Promise<ZarinpalCallbackResult> {
  const [payment] = await db
    .select({
      id: customerPayment.id,
      orderId: customerPayment.orderId,
      environment: customerPayment.environment,
      status: customerPayment.status,
      amountRial: customerPayment.amountRial,
      referenceId: customerPayment.referenceId,
    })
    .from(customerPayment)
    .where(eq(customerPayment.authority, authority))
    .limit(1);

  if (!payment) return { orderId: null, status: "NOT_FOUND" };
  if (payment.status === "PAID") {
    return { orderId: payment.orderId, status: "PAID" };
  }
  if (payment.status === "PAID_REVIEW") {
    return { orderId: payment.orderId, status: "PAID_REVIEW" };
  }

  if (callbackStatus !== "OK") {
    await db
      .update(customerPayment)
      .set({
        status: "CANCELLED",
        callbackStatus: callbackStatus.slice(0, 24),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(customerPayment.id, payment.id),
          inArray(customerPayment.status, ["PENDING", "VERIFY_ERROR", "CANCELLED"]),
        ),
      );
    return { orderId: payment.orderId, status: "CANCELLED" };
  }

  const claim = await db.transaction(async (tx) => {
    // Use the same order -> payment lock order as the successful callback
    // transition. A concurrent callback must not run verify twice.
    await tx
      .select({ id: customerOrder.id })
      .from(customerOrder)
      .where(eq(customerOrder.id, payment.orderId))
      .limit(1)
      .for("update");

    const [locked] = await tx
      .select({
        status: customerPayment.status,
        updatedAt: customerPayment.updatedAt,
      })
      .from(customerPayment)
      .where(eq(customerPayment.id, payment.id))
      .limit(1)
      .for("update");

    if (!locked) return "NOT_FOUND" as const;
    if (locked.status === "PAID") return "PAID" as const;
    if (locked.status === "PAID_REVIEW") return "PAID_REVIEW" as const;
    if (
      locked.status === "VERIFYING" &&
      locked.updatedAt.getTime() > Date.now() - 60_000
    ) {
      return "VERIFY_PENDING" as const;
    }

    await tx
      .update(customerPayment)
      .set({
        status: "VERIFYING",
        callbackStatus: "OK",
        updatedAt: new Date(),
      })
      .where(eq(customerPayment.id, payment.id));
    return "CLAIMED" as const;
  });

  if (claim !== "CLAIMED") {
    return {
      orderId: payment.orderId,
      status: claim,
    };
  }

  let verification;
  try {
    verification = await verifyZarinpalPayment({
      environment: payment.environment,
      amountRial: payment.amountRial,
      authority,
    });
  } catch (error) {
    verification = {
      ok: false as const,
      code: null,
      message: error instanceof Error ? error.message : "VERIFY_FAILED",
    };
  }

  if (!verification.ok) {
    await db
      .update(customerPayment)
      .set({
        status: "VERIFY_ERROR",
        providerCode: verification.code,
        providerMessage: safeProviderMessage(verification.message),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(customerPayment.id, payment.id),
          eq(customerPayment.status, "VERIFYING"),
        ),
      );
    return { orderId: payment.orderId, status: "VERIFY_ERROR" };
  }

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select({
        id: customerOrder.id,
        status: customerOrder.status,
        expiresAt: customerOrder.expiresAt,
        inventoryReleasedAt: customerOrder.inventoryReleasedAt,
      })
      .from(customerOrder)
      .where(eq(customerOrder.id, payment.orderId))
      .limit(1)
      .for("update");

    const [lockedPayment] = await tx
      .select({ status: customerPayment.status })
      .from(customerPayment)
      .where(eq(customerPayment.id, payment.id))
      .limit(1)
      .for("update");

    if (!lockedPayment || lockedPayment.status === "PAID") {
      return { orderId: payment.orderId, status: "PAID" as const };
    }
    if (lockedPayment.status === "PAID_REVIEW") {
      return { orderId: payment.orderId, status: "PAID_REVIEW" as const };
    }

    const now = new Date();
    const canFulfill =
      Boolean(order) &&
      order.status === "PENDING_PAYMENT" &&
      order.inventoryReleasedAt === null;

    if (canFulfill) {
      await tx
        .update(customerPayment)
        .set({
          status: "PAID",
          referenceId: verification.referenceId,
          providerCode: 100,
          providerMessage: verification.message
            ? safeProviderMessage(verification.message)
            : "Verified",
          verifiedAt: now,
          updatedAt: now,
        })
        .where(eq(customerPayment.id, payment.id));

      await tx
        .update(customerOrder)
        .set({
          status: "PAID",
          paymentStatus: "PAID",
          paidAt: now,
          updatedAt: now,
        })
        .where(eq(customerOrder.id, payment.orderId));

      return { orderId: payment.orderId, status: "PAID" as const };
    }

    // The expiry worker won the row lock and already released inventory, or
    // the order moved to another state. Record receipt for manual resolution.
    await tx
      .update(customerPayment)
      .set({
        status: "PAID_REVIEW",
        referenceId: verification.referenceId,
        providerCode: 100,
        providerMessage: "Payment verified after reservation expiry; manual review required.",
        verifiedAt: now,
        updatedAt: now,
      })
      .where(eq(customerPayment.id, payment.id));

    await tx
      .update(customerOrder)
      .set({
        status: "PAYMENT_REVIEW_REQUIRED",
        paymentStatus: "PAID_REVIEW",
        paidAt: now,
        updatedAt: now,
      })
      .where(eq(customerOrder.id, payment.orderId));

    return { orderId: payment.orderId, status: "PAID_REVIEW" as const };
  });
}
