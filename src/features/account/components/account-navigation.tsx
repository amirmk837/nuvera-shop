"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";

const items = [
  { href: "/account", label: "نمای کلی", icon: UserRound },
  { href: "/account/profile", label: "اطلاعات شخصی", icon: UserRound },
  { href: "/account/addresses", label: "نشانی‌های من", icon: MapPin },
  { href: "/account/orders", label: "سفارش‌های من", icon: Package },
  { href: "/account/security", label: "امنیت حساب", icon: ShieldCheck },
];

export function AccountNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="بخش‌های حساب کاربری" className="account-navigation scrollbar-none flex min-w-0 snap-x snap-proximity touch-pan-x gap-1 overflow-x-auto scroll-px-2 pb-1 lg:grid lg:overflow-visible lg:pb-0">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/account" ? pathname === href : pathname.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={[
              "group flex min-h-11 min-w-max shrink-0 snap-start items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition sm:text-sm",
              active
                ? "bg-[var(--surface-soft)] text-[var(--primary-dark)] shadow-sm"
                : "text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--foreground)]",
            ].join(" ")}
          >
            <span className={[
              "grid size-8 shrink-0 place-items-center rounded-lg transition",
              active ? "bg-[var(--surface)] text-[var(--primary)]" : "bg-transparent text-[var(--muted)] group-hover:text-[var(--primary)]",
            ].join(" ")}>
              <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
