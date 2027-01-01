"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

type AdminNavigationProps = {
  canReadProducts: boolean;
  canManageCategories: boolean;
  canManageRoles: boolean;
  canViewAudit: boolean;
  canManageShipping: boolean;
  canViewPayments: boolean;
};

export function AdminNavigation({
  canReadProducts,
  canManageCategories,
  canManageRoles,
  canViewAudit,
  canManageShipping,
  canViewPayments,
}: AdminNavigationProps) {
  const pathname = usePathname();
  const links = [
    { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true, visible: true },
    { href: "/admin/products", label: "محصولات", icon: Boxes, exact: false, visible: canReadProducts },
    { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree, exact: false, visible: canManageCategories },
    { href: "/admin/roles", label: "نقش‌ها و دسترسی‌ها", icon: ShieldCheck, exact: false, visible: canManageRoles },
    { href: "/admin/audit", label: "گزارش رویدادها", icon: ClipboardList, exact: false, visible: canViewAudit },
    { href: "/admin/shipping", label: "ارسال", icon: Truck, exact: false, visible: canManageShipping },
    { href: "/admin/payments", label: "پرداخت‌ها", icon: CreditCard, exact: false, visible: canViewPayments },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 shadow-[0_5px_24px_rgba(90,48,64,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
        <Link href="/admin" className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] sm:gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-xl font-black text-[var(--primary)]">ن</span>
          <span className="min-w-0">
            <span className="block text-sm font-black tracking-tight">nuvera</span>
            <span className="mt-0.5 hidden text-[9px] font-bold tracking-[0.16em] text-[var(--muted)] sm:block">ADMINISTRATION</span>
          </span>
        </Link>

        <nav aria-label="ناوبری پنل مدیریت" className="flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto py-2 [scrollbar-width:none] sm:justify-center sm:gap-2">
          {links.filter((link) => link.visible).map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-[11px] font-bold transition sm:px-4 sm:text-xs",
                  active
                    ? "bg-[var(--surface-soft)] text-[var(--primary-dark)] shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--foreground)]",
                ].join(" ")}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] px-2.5 text-[10px] font-bold text-[var(--muted)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary-dark)] sm:gap-2 sm:px-3 sm:text-xs"
        >
          <Store size={15} />
          <span className="hidden sm:inline">فروشگاه</span>
          <ChevronLeft size={14} />
        </Link>
      </div>
    </header>
  );
}
