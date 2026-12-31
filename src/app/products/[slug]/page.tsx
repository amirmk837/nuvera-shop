import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ImageOff, Package, Sparkles } from "lucide-react";

import { getPublicProductBySlug } from "@/features/catalog/public-queries";
import { StoreHeader } from "@/components/shared/store-header";
import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";

const toman = new Intl.NumberFormat("fa-IR");

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);

  if (!product) {
    return { title: "محصول پیدا نشد | نوورا" };
  }

  return {
    title: `${product.title} | نوورا`,
    description:
      product.shortDescription ??
      `مشاهدهٔ مشخصات و قیمت ${product.title} در فروشگاه نوورا.`,
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <>
      <StoreHeader />
      <Suspense fallback={<ProductFallback />}>
        <ProductContent params={params} />
      </Suspense>
    </>
  );
}

function ProductFallback() {
  return (
    <main className="mx-auto min-h-[70dvh] max-w-6xl px-3 py-8 sm:px-6">
      <div className="h-6 w-40 animate-pulse rounded-lg bg-[var(--surface)]" />
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-[var(--surface)]" />
        <div className="h-[520px] animate-pulse rounded-3xl bg-[var(--surface)]" />
      </div>
    </main>
  );
}

async function ProductContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);

  if (!product) notFound();

  const image = product.images?.[0];
  const discounted =
    product.discountedPriceToman !== null &&
    product.discountedPriceToman < product.priceToman;
  const currentPrice = discounted
    ? product.discountedPriceToman!
    : product.priceToman;
  const specifications = Object.entries(product.specifications ?? {});

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] w-full max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
      <nav aria-label="مسیر صفحه" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/shop" className="font-bold transition hover:text-[var(--primary-dark)]">فروشگاه</Link>
        <ArrowRight size={13} />
        <Link href={`/shop?category=${encodeURIComponent(product.categorySlug)}`} className="font-bold transition hover:text-[var(--primary-dark)]">{product.categoryName}</Link>
        <ArrowRight size={13} />
        <span className="max-w-[50vw] truncate font-semibold text-[var(--foreground)]">{product.title}</span>
      </nav>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-8">
        <section className="relative isolate min-w-0 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_10px_34px_rgba(90,48,64,0.05)]">
          <div className="relative aspect-square bg-[var(--background)]">
            {image ? (
              <Image
                src={image}
                alt={product.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 1023px) 100vw, 52vw"
                className="object-contain p-6 sm:p-10"
              />
            ) : (
              <div className="grid size-full place-items-center text-[var(--muted)]">
                <ImageOff size={46} strokeWidth={1.3} />
              </div>
            )}
            {product.isFeatured && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-3 py-1.5 text-[10px] font-bold text-[var(--primary-dark)] backdrop-blur">
                <Sparkles size={13} /> محصول منتخب
              </span>
            )}
          </div>
        </section>

        <section className="min-w-0 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_34px_rgba(90,48,64,0.05)] sm:p-7">
          <p className="text-xs font-bold text-[var(--primary-dark)]">{product.brand}</p>
          <h1 className="mt-2 break-words text-[clamp(1.4rem,3vw,2rem)] font-black leading-[1.55] tracking-tight">
            {product.title}
          </h1>
          <p className="mt-2 text-xs text-[var(--muted)]">{product.categoryName}</p>

          {product.shortDescription && (
            <p className="mt-5 text-sm leading-8 text-pretty text-[var(--muted)]">
              {product.shortDescription}
            </p>
          )}

          <div className="mt-6 rounded-2xl bg-[var(--background)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--muted)]">قیمت محصول</span>
              {discounted && (
                <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-[10px] font-black text-[var(--primary-dark)]">
                  قیمت با تخفیف
                </span>
              )}
            </div>
            {discounted && (
              <p className="mt-3 text-xs text-[var(--muted)] line-through">
                {toman.format(product.priceToman)} تومان
              </p>
            )}
            <p className="mt-1 text-2xl font-black tabular-nums">
              {toman.format(currentPrice)}{" "}
              <span className="text-xs font-medium text-[var(--muted)]">تومان</span>
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-4">
              {product.stockQuantity > 0 ? (
                <>
                  <CheckCircle2 size={17} className="text-emerald-600 dark:text-emerald-300" />
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">موجود و آمادهٔ سفارش</span>
                </>
              ) : (
                <>
                  <Package size={17} className="text-[var(--muted)]" />
                  <span className="text-xs font-bold text-[var(--muted)]">در حال حاضر ناموجود</span>
                </>
              )}
            </div>
          </div>

          {product.stockQuantity > 0 && (
            <div className="mt-5">
              <AddToCartButton productId={product.id} />
            </div>
          )}
          <Link
            href="/shop"
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)]"
          >
            بازگشت به فروشگاه <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      {(product.description || specifications.length > 0) && (
        <section className="mt-6 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.035)]">
          {product.description && (
            <div className="p-5 sm:p-7">
              <h2 className="text-base font-black">توضیحات محصول</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[var(--muted)]">
                {product.description}
              </p>
            </div>
          )}
          {specifications.length > 0 && (
            <div className="border-t border-[var(--border)] p-5 sm:p-7">
              <h2 className="text-base font-black">مشخصات محصول</h2>
              <dl className="mt-4 grid gap-0 sm:grid-cols-2">
                {specifications.map(([key, value], index) => (
                  <div key={key} className={`flex min-w-0 items-start justify-between gap-4 border-t border-[var(--border)] py-3 ${index % 2 === 0 ? "sm:pl-5" : "sm:pr-5"}`}>
                    <dt className="break-words text-xs font-bold text-[var(--muted)]">{key}</dt>
                    <dd className="max-w-[65%] break-words text-left text-xs font-semibold text-[var(--foreground)]">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
