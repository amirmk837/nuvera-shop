import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ImageIcon, PackagePlus, Pencil, Plus } from "lucide-react";

import { hasUserPermission, requirePermission } from "@/lib/authorization";
import { getAdminProducts } from "@/features/catalog/queries";

export const metadata = { title: "مدیریت محصولات" };

const statusLabels = {
  DRAFT: { label: "پیش‌نویس", className: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300" },
  PUBLISHED: { label: "منتشرشده", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" },
  ARCHIVED: { label: "بایگانی", className: "bg-[var(--surface-soft)] text-[var(--muted)]" },
} as const;

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; created?: string; updated?: string }>;
}) {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

function ProductsFallback() {
  return <main className="mx-auto max-w-6xl px-3 py-8 sm:px-6"><div className="h-14 animate-pulse rounded-2xl bg-[var(--surface)]" /><div className="mt-5 h-96 animate-pulse rounded-2xl bg-[var(--surface)]" /></main>;
}

async function ProductsContent({ searchParams }: { searchParams: Promise<{ status?: string; created?: string; updated?: string }> }) {
  const currentUser = await requirePermission("products.read");
  const [products, params, canCreateProducts, canUpdateProducts] = await Promise.all([
    getAdminProducts(),
    searchParams,
    hasUserPermission(currentUser.id, currentUser.role, "products.create"),
    hasUserPermission(currentUser.id, currentUser.role, "products.update"),
  ]);

  const selectedStatus = ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(params.status ?? "") ? params.status : "ALL";
  const filteredProducts = selectedStatus === "ALL" ? products : products.filter((item) => item.status === selectedStatus);
  const notice = params.created === "1" ? "محصول جدید ثبت شد." : params.updated === "1" ? "تغییرات محصول ذخیره شد." : "";

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-6 sm:px-6 sm:py-9">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">CATALOG / PRODUCTS</p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">محصولات</h1>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)]">مشاهده و ویرایش اطلاعات پایه، قیمت و موجودی محصولات.</p>
        </div>
        {canCreateProducts && (
          <Link href="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white shadow-sm shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)]">
            <Plus size={16} /> افزودن محصول
          </Link>
        )}
      </header>

      {notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{notice}</p>}

      <div className="mt-5 flex flex-wrap gap-2" aria-label="فیلتر وضعیت محصول">
        {[
          ["ALL", "همه"],
          ["PUBLISHED", "منتشرشده"],
          ["DRAFT", "پیش‌نویس"],
          ["ARCHIVED", "بایگانی"],
        ].map(([value, label]) => (
          <Link key={value} href={value === "ALL" ? "/admin/products" : `/admin/products?status=${value}`} aria-current={selectedStatus === value ? "page" : undefined}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${selectedStatus === value ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--primary-dark)]"}`}>
            {label}
          </Link>
        ))}
      </div>

      <section className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.04)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3 sm:px-5">
          <p className="text-xs font-bold">فهرست محصولات</p>
          <span className="text-[11px] tabular-nums text-[var(--muted)]">{new Intl.NumberFormat("fa-IR").format(filteredProducts.length)} مورد</span>
        </div>
        {filteredProducts.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]"><PackagePlus size={23} /></span>
            <h2 className="mt-4 text-sm font-black">محصولی در این بخش وجود ندارد</h2>
            <p className="mt-2 text-xs text-[var(--muted)]">
              {canCreateProducts ? "می‌توانید اولین محصول را ثبت کنید." : "هنوز محصولی برای نمایش ثبت نشده است."}
            </p>
            {canCreateProducts && (
              <Link href="/admin/products/new" className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white"><Plus size={14} /> افزودن محصول</Link>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-right text-xs">
                <thead className="bg-[var(--background)] text-[var(--muted)]">
                  <tr><th className="px-5 py-3 font-bold">محصول</th><th className="px-4 py-3 font-bold">دسته‌بندی</th><th className="px-4 py-3 font-bold">قیمت</th><th className="px-4 py-3 font-bold">موجودی</th><th className="px-4 py-3 font-bold">وضعیت</th><th className="px-4 py-3 font-bold">عملیات</th></tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredProducts.map((item) => {
                    const status = statusLabels[item.status];
                    return (
                      <tr key={item.id} className="transition hover:bg-[var(--background)]/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--surface-soft)] text-[var(--muted)]">
                              {item.images?.[0] ? <span className="text-[9px]">تصویر</span> : <ImageIcon size={18} />}
                            </span>
                            <span className="min-w-0"><span className="block max-w-64 truncate font-bold">{item.title}</span><span className="mt-1 block text-[10px] text-[var(--muted)]" dir="ltr">{item.sku} · {item.brand}</span></span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[var(--muted)]">{item.categoryName ?? "بدون دسته"}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums">{new Intl.NumberFormat("fa-IR").format(item.discountedPriceToman ?? item.priceToman)} <span className="text-[10px] font-normal text-[var(--muted)]">تومان</span></td>
                        <td className="px-4 py-3.5 tabular-nums">{new Intl.NumberFormat("fa-IR").format(item.stockQuantity)}</td>
                        <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${status.className}`}>{status.label}</span></td>
                        <td className="px-4 py-3.5">
                          {canUpdateProducts && (
                            <Link href={`/admin/products/${item.id}/edit`} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 font-bold transition hover:border-[var(--primary)]/50 hover:text-[var(--primary-dark)]"><Pencil size={13} /> ویرایش <ArrowLeft size={12} /></Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid gap-0 divide-y divide-[var(--border)] md:hidden">
              {filteredProducts.map((item) => {
                const status = statusLabels[item.status];
                return (
                  <article key={item.id} className="min-w-0 p-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--muted)]">{item.images?.[0] ? <ImageIcon size={19} /> : <ImageIcon size={19} />}</span>
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words text-sm font-bold leading-6">{item.title}</h2>
                        <p className="mt-1 break-all text-[10px] text-[var(--muted)]" dir="ltr">{item.sku} · {item.brand}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${status.className}`}>{status.label}</span>
                          <span className="text-[10px] text-[var(--muted)]">{item.categoryName ?? "بدون دسته"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div><p className="text-sm font-black tabular-nums">{new Intl.NumberFormat("fa-IR").format(item.discountedPriceToman ?? item.priceToman)} <span className="text-[10px] font-normal text-[var(--muted)]">تومان</span></p><p className="mt-1 text-[10px] text-[var(--muted)]">موجودی: {new Intl.NumberFormat("fa-IR").format(item.stockQuantity)}</p></div>
                      {canUpdateProducts && <Link href={`/admin/products/${item.id}/edit`} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 text-xs font-bold"><Pencil size={13} /> ویرایش</Link>}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
      <p className="mt-4 text-[11px] leading-6 text-[var(--muted)]">در این مرحله ۱۰۰ محصول آخر نمایش داده می‌شود. حذف فیزیکی غیرفعال است تا ارتباط سوابق فروش و سفارش‌ها حفظ شود.</p>
    </main>
  );
}
