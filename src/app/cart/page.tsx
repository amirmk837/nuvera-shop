import type { Metadata } from "next";

import { StoreHeader } from "@/components/shared/store-header";
import { CartPage } from "@/features/cart/components/cart-page";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "مرور محصولات انتخاب‌شده در سبد خرید نوورا.",
};

export default function CartRoute() {
  return (
    <>
      <StoreHeader />
      <CartPage />
    </>
  );
}
