import {
  addCartItemSchema,
  removeCartItemSchema,
  updateCartItemQuantitySchema,
} from "@/features/cart/validation";
import {
  addCartItem,
  removeCartItem,
  setCartItemQuantity,
} from "@/features/cart/service";
import {
  cartApiErrorResponse,
  cartResponseHeaders,
  getCartApiCustomer,
  rejectCrossOriginMutation,
} from "@/features/cart/api-access";

export async function POST(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const access = await getCartApiCustomer();
  if ("response" in access) return access.response;

  const body = await request.json().catch(() => null);
  const parsed = addCartItemSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "اطلاعات محصول یا تعداد معتبر نیست." },
      { status: 400, headers: cartResponseHeaders },
    );
  }

  try {
    await addCartItem(
      access.userId,
      parsed.data.productId,
      parsed.data.quantity ?? 1,
    );
    return Response.json({ ok: true }, { headers: cartResponseHeaders });
  } catch (error) {
    return cartApiErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const access = await getCartApiCustomer();
  if ("response" in access) return access.response;

  const body = await request.json().catch(() => null);
  const parsed = updateCartItemQuantitySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "اطلاعات محصول یا تعداد معتبر نیست." },
      { status: 400, headers: cartResponseHeaders },
    );
  }

  try {
    await setCartItemQuantity(
      access.userId,
      parsed.data.productId,
      parsed.data.quantity,
    );
    return Response.json({ ok: true }, { headers: cartResponseHeaders });
  } catch (error) {
    return cartApiErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const access = await getCartApiCustomer();
  if ("response" in access) return access.response;

  const body = await request.json().catch(() => null);
  const parsed = removeCartItemSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "شناسه محصول معتبر نیست." },
      { status: 400, headers: cartResponseHeaders },
    );
  }

  try {
    await removeCartItem(access.userId, parsed.data.productId);
    return Response.json({ ok: true }, { headers: cartResponseHeaders });
  } catch (error) {
    return cartApiErrorResponse(error);
  }
}
