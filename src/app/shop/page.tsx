import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/catalog/product-card";
import { StoreHeader } from "@/components/shared/store-header";
import {
  getPublicCategories,
  getPublicProducts,
  type PublicCatalogSort,
} from "@/features/catalog/public-queries";

export const metadata = {
  title: "فروشگاه محصولات نوورا",
  description: "محصولات مراقبت پوست، مو، بدن، آرایشی و بهداشتی را در فروشگاه نوورا ببینید.",
};

type ShopSearchParams = {
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
};

const sortOptions: { value: PublicCatalogSort; label: string }[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
];

function shopHref({
  query,
  category,
  sort,
  page,
}: {
  query?: string;
  category?: string;
  sort?: PublicCatalogSort;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  if (sort && sort !== "newest") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/shop?${search}` : "/shop";
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  return (
    <>
      <StoreHeader />
      <Suspense fallback={<ShopFallback />}>
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function ShopFallback() {
  return (
    <main className="mx-auto min-h-[70dvh] max-w-6xl px-3 py-8 sm:px-6">
      <div className="h-32 animate-pulse rounded-3xl bg-[var(--surface)]" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-[var(--surface)]" />
        ))}
      </div>
    </main>
  );
}

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 80) ?? "";
  const categorySlug = params.category?.trim().slice(0, 100) || undefined;
  const sort: PublicCatalogSort = sortOptions.some((option) => option.value === params.sort)
    ? (params.sort as PublicCatalogSort)
    : "newest";
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) ? Math.max(1, Math.min(999, parsedPage)) : 1;

  const [categories, result] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ query, categorySlug, sort, page }),
  ]);
  const selectedCategory = categories.find((item) => item.slug === categorySlug);

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] w-full max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
      <header className="relative isolate overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_38px_rgba(90,48,64,0.05)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-[var(--primary)]/8 blur-3xl" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-black tracking-[0.16em] text-[var(--primary)]">NUVERA STORE</p>
            <h1 className="mt-2 text-[clamp(1.55rem,3vw,2.25rem)] font-black leading-[1.5] tracking-tight">
              {selectedCategory ? selectedCategory.name : "فروشگاه محصولات"}
            </h1>
            <p className="mt-2 max-w-[60ch] text-xs leading-6 text-[var(--muted)] sm:text-sm sm:leading-7">
              محصولات مراقبت و زیبایی را بررسی کنید و جزئیات هر محصول را ببینید.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-soft)] px-4 py-3 text-center">
            <p className="text-xl font-black tabular-nums text-[var(--primary-dark)]">
              {new Intl.NumberFormat("fa-IR").format(result.total)}
            </p>
            <p className="mt-0.5 text-[10px] font-bold text-[var(--muted)]">محصول قابل نمایش</p>
          </div>
        </div>
      </header>

      <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4">
        <form action="/shop" method="get" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px_auto]">
          <label className="relative min-w-0">
            <span className="sr-only">جست‌وجوی محصول</span>
            <Search size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              maxLength={80}
              placeholder="نام محصول یا برند را جست‌وجو کنید"
              className="h-11 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--background)] pr-10 pl-3 text-xs text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/75 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
            />
          </label>
          <input type="hidden" name="category" value={categorySlug ?? ""} />
          <label className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3">
            <SlidersHorizontal size={15} className="shrink-0 text-[var(--muted)]" />
            <span className="shrink-0 text-[10px] font-bold text-[var(--muted)]">مرتب‌سازی</span>
            <select
              name="sort"
              defaultValue={sort}
              className="min-w-0 flex-1 bg-transparent text-xs font-bold text-[var(--foreground)] outline-none"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            اعمال فیلتر
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
          <Link
            href={shopHref({ query, sort })}
            aria-current={!categorySlug ? "page" : undefined}
            className={`rounded-full px-3.5 py-2 text-[11px] font-bold transition ${!categorySlug ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--primary-dark)]"}`}
          >
            همهٔ دسته‌ها
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={shopHref({ query, category: item.slug, sort })}
              aria-current={categorySlug === item.slug ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-[11px] font-bold transition ${categorySlug === item.slug ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] text-[var(--muted)] hover:border-[var(--primary)]/40 hover:text-[var(--primary-dark)]"}`}
            >
              {item.name}
            </Link>
          ))}
          {(query || categorySlug) && (
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--primary-dark)]"
            >
              <X size={13} /> پاک‌کردن فیلترها
            </Link>
          )}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-black">
            {selectedCategory ? `محصولات ${selectedCategory.name}` : "همهٔ محصولات"}
          </h2>
          <p className="text-[11px] text-[var(--muted)]">
            نمایش {new Intl.NumberFormat("fa-IR").format(result.items.length)} از {new Intl.NumberFormat("fa-IR").format(result.total)} محصول
          </p>
        </div>

        {result.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <Search size={24} />
            </span>
            <h2 className="mt-4 text-base font-black">محصولی پیدا نشد</h2>
            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
              عبارت جست‌وجو یا دسته‌بندی انتخاب‌شده را تغییر دهید.
            </p>
            <Link href="/shop" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold hover:border-[var(--primary)]">
              نمایش همهٔ محصولات <ArrowLeft size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {result.items.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        )}
      </section>

      {result.totalPages > 1 && (
        <nav aria-label="صفحه‌بندی محصولات" className="mt-8 flex items-center justify-center gap-3">
          {result.page > 1 ? (
            <Link href={shopHref({ query, category: categorySlug, sort, page: result.page - 1 })} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold hover:border-[var(--primary)]">
              صفحهٔ قبل <ArrowLeft size={14} />
            </Link>
          ) : <span />}
          <span className="rounded-xl bg-[var(--surface-soft)] px-4 py-2.5 text-xs font-bold tabular-nums text-[var(--primary-dark)]">
            {new Intl.NumberFormat("fa-IR").format(result.page)} از {new Intl.NumberFormat("fa-IR").format(result.totalPages)}
          </span>
          {result.page < result.totalPages ? (
            <Link href={shopHref({ query, category: categorySlug, sort, page: result.page + 1 })} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold hover:border-[var(--primary)]">
              <ArrowLeft size={14} className="rotate-180" /> صفحهٔ بعد
            </Link>
          ) : <span />}
        </nav>
      )}
    </main>
  );
}
