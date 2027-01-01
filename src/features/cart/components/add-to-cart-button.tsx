"use client";

import { useState } from "react";
import Link from "next/link";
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
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [requiresLogin, setRequiresLogin] = useState(false);

  async function handleAdd() {
    if (pending || disabled) return;
    setPending(true);
    setNotice(null);
    setRequiresLogin(false);
    setAdded(false);

    const result = await addItem(productId);
    if (result.ok) {
      setAdded(true);
    } else if (result.requiresLogin) {
      setRequiresLogin(true);
      setNotice("برای ذخیرهٔ سبد خرید، ابتدا وارد حساب مشتری خود شوید.");
    } else {
      setNotice(result.message || "افزودن محصول به سبد انجام نشد.");
    }

    setPending(false);
  }

  return (
    <div className="grid min-w-0 gap-1.5">
      <button
        type="button"
        disabled={disabled || pending}
        onClick={handleAdd}
        className={
          "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-45 " +
          (added
            ? "border border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
            : "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]") +
          (compact ? " sm:min-h-9 sm:text-[11px]" : "")
        }
      >
        {added ? <Check size={15} /> : <ShoppingBag size={15} />}
        {disabled
          ? "ناموجود"
          : pending
            ? "در حال افزودن..."
            : added
              ? "به سبد اضافه شد"
              : "افزودن به سبد"}
      </button>
      {notice && (
        <p role="status" className="text-center text-[10px] leading-5 text-[var(--muted)]">
          {notice}{" "}
          {requiresLogin && (
            <Link href="/login" className="font-bold text-[var(--primary-dark)] underline underline-offset-2">
              ورود به حساب
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
