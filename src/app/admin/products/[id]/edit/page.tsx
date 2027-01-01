import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { requirePermission } from "@/lib/authorization";
import { getAdminCategories, getAdminProductById } from "@/features/catalog/queries";
import { ProductForm, type ProductFormValues } from "@/features/catalog/components/product-form";

export const metadata = { title: "ویرایش محصول" };

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto mt-8 h-96 max-w-5xl animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}

async function EditProductContent({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("products.update");
  const { id } = await params;
  const [record, categories] = await Promise.all([getAdminProductById(id), getAdminCategories()]);
  if (!record) notFound();

  const initialValues: ProductFormValues = {
    id: record.id,
    title: record.title,
    slug: record.slug,
    sku: record.sku,
    brand: record.brand,
    categoryId: record.categoryId,
    shortDescription: record.shortDescription,
    description: record.description,
    priceToman: record.priceToman.toString(),
    discountedPriceToman: record.discountedPriceToman?.toString() ?? "",
    stockQuantity: String(record.stockQuantity),
    images: (record.images ?? []).join("\n"),
    status: record.status,
    isFeatured: record.isFeatured,
  };

  return (
    <main className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-9">
      <Link href="/admin/products" className="inline-flex min-h-9 items-center gap-2 rounded-lg text-xs font-bold text-[var(--muted)] transition hover:text-[var(--primary-dark)]"><ArrowRight size={15} /> بازگشت به محصولات</Link>
      <header className="mb-6 mt-4">
        <p className="text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">CATALOG / EDIT PRODUCT</p>
        <h1 className="mt-2 break-words text-2xl font-black sm:text-3xl">ویرایش {record.title}</h1>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">شناسهٔ داخلی و سوابق محصول حفظ می‌شوند.</p>
      </header>
      <ProductForm categories={categories.map(({ id, name }) => ({ id, name }))} initialValues={initialValues} />
    </main>
  );
}
