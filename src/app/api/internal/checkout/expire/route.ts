import { timingSafeEqual } from "node:crypto";

import { expirePendingOrderReservations } from "@/features/orders/service";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { error: "CRON_NOT_CONFIGURED" },
      { status: 503, headers: responseHeaders },
    );
  }

  const authorization = request.headers.get("authorization") ?? "";
  const expected = Buffer.from("Bearer " + secret);
  const supplied = Buffer.from(authorization);
  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    return Response.json(
      { error: "UNAUTHORIZED" },
      { status: 401, headers: responseHeaders },
    );
  }

  try {
    const releasedOrders = await expirePendingOrderReservations();
    return Response.json(
      { releasedOrders },
      { headers: responseHeaders },
    );
  } catch (error) {
    console.error("[checkout] Reservation expiry failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return Response.json(
      { error: "RESERVATION_EXPIRY_FAILED" },
      { status: 500, headers: responseHeaders },
    );
  }
}
