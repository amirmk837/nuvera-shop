import { getCurrentSession } from "@/lib/auth-session";
import { CartServiceError } from "@/features/cart/service";

const responseHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function getCartApiCustomer(): Promise<
  { userId: string } | { response: Response }
> {
  const session = await getCurrentSession();

  if (!session) {
    return {
      response: Response.json(
        { error: "برای مدیریت سبد خرید ابتدا وارد حساب خود شوید." },
        { status: 401, headers: responseHeaders },
      ),
    };
  }

  if (session.user.role !== "customer") {
    return {
      response: Response.json(
        { error: "این بخش فقط برای حساب مشتریان در دسترس است." },
        { status: 403, headers: responseHeaders },
      ),
    };
  }

  return { userId: session.user.id };
}

export function rejectCrossOriginMutation(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return Response.json(
      { error: "مبدأ درخواست معتبر نیست." },
      { status: 403, headers: responseHeaders },
    );
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return Response.json(
        { error: "مبدأ درخواست معتبر نیست." },
        { status: 403, headers: responseHeaders },
      );
    }
  } catch {
    return Response.json(
      { error: "مبدأ درخواست معتبر نیست." },
      { status: 403, headers: responseHeaders },
    );
  }

  return null;
}

export function cartApiErrorResponse(error: unknown) {
  if (error instanceof CartServiceError) {
    return Response.json(
      { error: error.message, code: error.code },
      { status: error.statusCode, headers: responseHeaders },
    );
  }

  console.error("[cart-api] Request failed.", {
    reason: error instanceof Error ? error.message : "UNKNOWN",
  });

  return Response.json(
    { error: "در انجام درخواست سبد خرید خطایی رخ داد." },
    { status: 500, headers: responseHeaders },
  );
}

export { responseHeaders as cartResponseHeaders };
