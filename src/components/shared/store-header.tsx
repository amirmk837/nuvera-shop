import Link from "next/link";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AuthNav } from "@/features/auth/components/auth-nav";
import { CartNavLink } from "@/features/cart/components/cart-nav-link";

export function StoreHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 px-3 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex min-h-11 w-full max-w-6xl items-center justify-between gap-3">
        <Link href="/" aria-label="صفحه اصلی نوورا" className="flex shrink-0 items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface-soft)] text-xl font-black text-[var(--primary)]">ن</span>
          <span className="text-lg font-black tracking-tight text-[var(--foreground)]">نوورا</span>
        </Link>

        <nav aria-label="منوی فروشگاه" className="hidden items-center gap-5 text-xs font-bold text-[var(--muted)] sm:flex">
          <Link href="/shop" className="transition hover:text-[var(--primary-dark)]">همه محصولات</Link>
          <Link href="/shop?category=skin-face" className="transition hover:text-[var(--primary-dark)]">پوست و صورت</Link>
          <Link href="/shop?category=hair" className="transition hover:text-[var(--primary-dark)]">مراقبت مو</Link>
          <Link href="/shop?category=body" className="transition hover:text-[var(--primary-dark)]">مراقبت بدن</Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <CartNavLink />
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
