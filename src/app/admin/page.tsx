import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Boxes,
  FolderTree,
  PackageCheck,
  PackageSearch,
  Plus,
} from "lucide-react";

import { requireUser } from "@/lib/auth-session";
import { hasUserPermission } from "@/lib/authorization";
import { getAdminCatalogStats } from "@/features/catalog/queries";

export const metadata = { title: "داشبورد مدیریت" };

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminHome />
    </Suspense>
  );
}

function AdminFallback() {
  return (
    <main className="mx-auto min-h-[70dvh] max-w-6xl px-3 py-8 sm:px-6">
      <div className="h-36 animate-pulse rounded-3xl bg-[var(--surface)]" />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-[var(--surface)]" />
        ))}
      </div>
    </main>
  );
}

async function AdminHome() {
  const currentUser = await requireUser();
  const [canReadCatalog, canCreateProducts, canManageCategories] = await Promise.all([
    hasUserPermission(currentUser.id, currentUser.role, "products.read"),
    hasUserPermission(currentUser.id, currentUser.role, "products.create"),
    hasUserPermission(currentUser.id, currentUser.role, "categories.manage"),
  ]);
  const stats = canReadCatalog ? await getAdminCatalogStats() : null;

  const cards = stats
    ? [
        { label: "همهٔ محصولات", value: stats.products, icon: Boxes, href: "/admin/products", tone: "bg-[var(--surface-soft)] text-[var(--primary-dark)]" },
        { label: "محصولات منتشرشده", value: stats.published, icon: PackageCheck, href: "/admin/products?status=PUBLISHED", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" },
        { label: "پیش‌نویس‌ها", value: stats.drafts, icon: PackageSearch, href: "/admin/products?status=DRAFT", tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300" },
        { label: "دسته‌بندی‌های فعال", value: stats.categories, icon: FolderTree, href: "/admin/categories", tone: "bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300" },
      ]
    : [];

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-6 sm:px-6 sm:py-9">
      <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_14px_44px_rgba(90,48,64,0.06)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-[var(--primary)]/8 blur-3xl" />
        <p className="text-[10px] font-black tracking-[0.2em] text-[var(--primary)]">NUVERA ADMINISTRATION</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[clamp(1.6rem,3.4vw,2.35rem)] font-black leading-[1.5] tracking-tight text-pretty">سلام {currentUser.name}</h1>
            <p className="mt-2 max-w-[62ch] text-sm leading-7 text-[var(--muted)]">
              {canReadCatalog
                ? "نمای کلی وضعیت کاتالوگ فروشگاه و دسترسی سریع به مدیریت محصولات و دسته‌بندی‌ها."
                : "دسترسی‌های مدیریتی حساب شما از نقش تخصیص‌یافته کنترل می‌شود."}
            </p>
          </div>
          {canCreateProducts && (
            <Link href="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white shadow-md shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)]">
              <Plus size={16} /> افزودن محصول
            </Link>
          )}
        </div>
      </section>

      {stats ? (
        <>
          <section aria-label="آمار کاتالوگ" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cards.filter((card) => card.href !== "/admin/categories" || canManageCategories).map(({ label, value, icon: Icon, href, tone }) => (
              <Link key={label} href={href} className="group min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_6px_24px_rgba(90,48,64,0.035)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className={"grid size-10 shrink-0 place-items-center rounded-xl " + tone}><Icon size={19} /></span>
                  <ArrowLeft size={16} className="text-[var(--muted)] transition group-hover:-translate-x-1 group-hover:text-[var(--primary)]" />
                </div>
                <p className="mt-4 text-[11px] font-bold text-[var(--muted)]">{label}</p>
                <p className="mt-1 text-2xl font-black tabular-nums">{new Intl.NumberFormat("fa-IR").format(value)}</p>
              </Link>
            ))}
          </section>

          <section className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Boxes size={18} className="text-[var(--primary)]" />
                <h2 className="text-sm font-black">مدیریت محصولات</h2>
              </div>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">ثبت اطلاعات محصول، کنترل قیمت و موجودی، تعیین وضعیت انتشار و مدیریت تصاویر.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/admin/products" className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold transition hover:border-[var(--primary)]/50 hover:text-[var(--primary-dark)]">مشاهده محصولات <ArrowLeft size={14} /></Link>
                {canCreateProducts && <Link href="/admin/products/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--surface-soft)] px-4 text-xs font-bold text-[var(--primary-dark)] transition hover:bg-[var(--primary)]/10"><Plus size={14} /> محصول جدید</Link>}
              </div>
            </div>
            {canManageCategories && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <FolderTree size={18} className="text-[var(--primary)]" />
                <h2 className="text-sm font-black">دسته‌بندی‌های فروشگاه</h2>
              </div>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">ساخت دسته‌های اصلی و زیر‌دسته‌ها برای ساختار منظم محصولات.</p>
              <Link href="/admin/categories" className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold transition hover:border-[var(--primary)]/50 hover:text-[var(--primary-dark)]">مدیریت دسته‌بندی‌ها <ArrowLeft size={14} /></Link>
            </div>
            )}
          </section>
        </>
      ) : (
        <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm leading-7 text-[var(--muted)]">
          برای حساب شما فعلاً ماژول مدیریتی دیگری فعال شده است. از پیوندهای بالای صفحه برای ورود به بخش‌های مجاز استفاده کنید.
        </section>
      )}
    </main>
  );
}
