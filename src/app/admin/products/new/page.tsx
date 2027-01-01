import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { requirePermission } from "@/lib/authorization";
import { getAdminCategories } from "@/features/catalog/queries";
import { ProductForm } from "@/features/catalog/components/product-form";

export const metadata = { title: "افزودن محصول" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-8 h-96 max-w-5xl animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <NewProductContent />
    </Suspense>
  );
}

async function NewProductContent() {
  await requirePermission("products.create");
  const categories = await getAdminCategories();

  return (
    <main className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-9">
      <Link href="/admin/products" className="inline-flex min-h-9 items-center gap-2 rounded-lg text-xs font-bold text-[var(--muted)] transition hover:text-[var(--primary-dark)]"><ArrowRight size={15} /> بازگشت به محصولات</Link>
      <header className="mb-6 mt-4">
        <p className="text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">CATALOG / NEW PRODUCT</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">افزودن محصول</h1>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">اطلاعات محصول را وارد کنید. برای انتشار، دسته‌بندی و تصویر اصلی ضروری است.</p>
      </header>
      <ProductForm categories={categories.filter((item) => item.isActive).map(({ id, name }) => ({ id, name }))} />
    </main>
  );
}
