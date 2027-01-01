"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/features/cart/cart-provider";

export function CartNavLink() {
  const { itemCount, hydrated } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={hydrated && itemCount > 0 ? "سبد خرید، " + itemCount + " کالا" : "سبد خرید"}
      className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
    >
      <ShoppingBag size={18} />
      {hydrated && itemCount > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-[var(--primary)] px-1 py-0.5 text-[9px] font-black leading-none text-white">
          {itemCount > 99 ? "۹۹+" : new Intl.NumberFormat("fa-IR").format(itemCount)}
        </span>
      )}
    </Link>
  );
}
