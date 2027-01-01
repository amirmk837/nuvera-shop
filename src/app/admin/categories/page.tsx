import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, FolderTree } from "lucide-react";

import { requirePermission } from "@/lib/authorization";
import { getAdminCategories } from "@/features/catalog/queries";
import { CategoryCreateForm } from "@/features/catalog/components/category-create-form";

export const metadata = { title: "مدیریت دسته‌بندی‌ها" };

export default function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  return (
    <Suspense fallback={<CategoriesFallback />}>
      <CategoriesContent searchParams={searchParams} />
    </Suspense>
  );
}

function CategoriesFallback() {
  return <main className="mx-auto grid max-w-6xl gap-5 px-3 py-8 sm:px-6 lg:grid-cols-[.8fr_1.2fr]"><div className="h-96 animate-pulse rounded-2xl bg-[var(--surface)]" /><div className="h-96 animate-pulse rounded-2xl bg-[var(--surface)]" /></main>;
}

async function CategoriesContent({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  await requirePermission("categories.manage");
  const [categories, params] = await Promise.all([getAdminCategories(), searchParams]);
  const parentNames = new Map(categories.map((item) => [item.id, item.name]));

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-6 sm:px-6 sm:py-9">
      <Link href="/admin" className="inline-flex min-h-9 items-center gap-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--primary-dark)]"><ArrowRight size={15} /> داشبورد</Link>
      <header className="mb-6 mt-4">
        <p className="text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">CATALOG / CATEGORIES</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">دسته‌بندی‌ها</h1>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">ساختار دسته‌های اصلی و زیر‌دسته‌های محصولات را مدیریت کنید.</p>
      </header>

      {params.created === "1" && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">دسته‌بندی جدید ثبت شد.</p>}

      <div className="grid min-w-0 gap-5 lg:grid-cols-[.82fr_1.18fr]">
        <section className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_8px_28px_rgba(90,48,64,0.04)] sm:p-5">
          <CategoryCreateForm categories={categories.filter((item) => item.isActive).map(({ id, name }) => ({ id, name }))} />
        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2"><FolderTree size={17} className="text-[var(--primary)]" /><h2 className="text-sm font-black">ساختار دسته‌بندی‌ها</h2></div>
            <span className="text-[11px] tabular-nums text-[var(--muted)]">{new Intl.NumberFormat("fa-IR").format(categories.length)} دسته</span>
          </div>
          {categories.length === 0 ? (
            <div className="px-5 py-14 text-center text-xs leading-6 text-[var(--muted)]">هنوز دسته‌بندی‌ای ثبت نشده است.</div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {categories.map((item) => (
                <li key={item.id} className="flex min-w-0 items-start justify-between gap-3 px-4 py-4 sm:px-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${item.parentId ? "bg-[var(--background)] text-[var(--muted)]" : "bg-[var(--surface-soft)] text-[var(--primary)]"}`}><FolderTree size={17} /></span>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold">{item.name}</p>
                      <p dir="ltr" className="mt-1 break-all text-[10px] text-[var(--muted)]">{item.slug}</p>
                      {item.parentId && <p className="mt-1 text-[10px] text-[var(--muted)]">زیرمجموعهٔ {parentNames.get(item.parentId) ?? "دستهٔ دیگر"}</p>}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${item.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : "bg-[var(--surface-soft)] text-[var(--muted)]"}`}>{item.isActive ? "فعال" : "غیرفعال"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="mt-5 rounded-xl border border-dashed border-[var(--border)] px-4 py-3 text-[11px] leading-6 text-[var(--muted)]">در این مرحله امکان ایجاد دسته و زیر‌دسته فعال است. ویرایش و غیرفعال‌سازی دسته‌ها در گام بعدی تکمیل می‌شود.</p>
    </main>
  );
}
