"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/cart-provider";

export function AddToCartButton({
  productId,
  disabled = false,
  compact = false,
}: {
  productId: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        addItem(productId);
        setAdded(true);
      }}
      className={
        "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-45 " +
        (added
          ? "border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
          : "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]") +
        (compact ? " sm:min-h-9 sm:text-[11px]" : "")
      }
    >
      {added ? <Check size={15} /> : <ShoppingBag size={15} />}
      {disabled ? "ناموجود" : added ? "به سبد اضافه شد" : "افزودن به سبد"}
    </button>
  );
}
