import {
  clearCustomerCart,
  getCustomerCartItems,
} from "@/features/cart/service";
import {
  cartApiErrorResponse,
  cartResponseHeaders,
  getCartApiCustomer,
  rejectCrossOriginMutation,
} from "@/features/cart/api-access";

export async function GET() {
  const access = await getCartApiCustomer();
  if ("response" in access) return access.response;

  try {
    const items = await getCustomerCartItems(access.userId);
    return Response.json({ items }, { headers: cartResponseHeaders });
  } catch (error) {
    return cartApiErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const access = await getCartApiCustomer();
  if ("response" in access) return access.response;

  try {
    await clearCustomerCart(access.userId);
    return Response.json({ ok: true }, { headers: cartResponseHeaders });
  } catch (error) {
    return cartApiErrorResponse(error);
  }
}
