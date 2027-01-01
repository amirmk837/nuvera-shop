import { NextResponse } from "next/server";

import { handleZarinpalCallback } from "@/features/payments/service";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET(request: Request) {
  const current = new URL(request.url);
  const authority = current.searchParams.get("Authority") ?? "";
  const callbackStatus = current.searchParams.get("Status") ?? "NOK";

  if (!/^[A-Za-z0-9_-]{6,128}$/.test(authority)) {
    return NextResponse.redirect(
      new URL("/checkout/result?state=invalid_callback", current.origin),
      { status: 303, headers: responseHeaders },
    );
  }

  try {
    const result = await handleZarinpalCallback(authority, callbackStatus);
    const appBase = process.env.NEXT_PUBLIC_APP_URL || current.origin;
    const destination = new URL("/checkout/result", appBase);

    destination.searchParams.set("state", result.status.toLowerCase());
    if (result.orderId) destination.searchParams.set("orderId", result.orderId);

    return NextResponse.redirect(destination, {
      status: 303,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[payments] Zarinpal callback processing failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    const destination = new URL("/checkout/result?state=verification_error", current.origin);
    return NextResponse.redirect(destination, {
      status: 303,
      headers: responseHeaders,
    });
  }
}
