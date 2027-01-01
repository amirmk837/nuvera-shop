import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getCheckoutQuote } from "@/features/checkout/quote";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: responseHeaders });
  }
  if (session.user.role !== "customer") {
    return Response.json({ error: "CUSTOMER_ACCOUNT_REQUIRED" }, { status: 403, headers: responseHeaders });
  }

  const quote = await getCheckoutQuote(session.user.id);
  return Response.json(quote, { headers: responseHeaders });
}
