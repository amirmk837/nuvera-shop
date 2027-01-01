"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { useCart } from "@/features/cart/cart-provider";

type CartProduct = {
  id: string;
  title: string;
  slug: string;
  brand: string;
  priceToman: string;
  discountedPriceToman: string | null;
  stockQuantity: number;
  images: string[] | null;
  categoryName: string;
};

const toman = new Intl.NumberFormat("fa-IR");

function formatPrice(value: string) {
  return toman.format(BigInt(value));
}

function finalPrice(product: CartProduct) {
  const price = BigInt(product.priceToman);
  const discounted = product.discountedPriceToman
    ? BigInt(product.discountedPriceToman)
    : null;
  return discounted !== null && discounted > BigInt(0) && discounted < price ? discounted : price;
}

export function CartPage() {
  const { items, hydrated, syncStatus, retrySync, setQuantity, removeItem, clearCart } = useCart();
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  const idsKey = useMemo(
    () => items.map((item) => item.productId).sort().join(","),
    [items],
  );

  useEffect(() => {
    if (!hydrated || !idsKey) return;

    const controller = new AbortController();
    const allIds = idsKey.split(",");
    const batches: string[][] = [];
    for (let index = 0; index < allIds.length; index += 100) {
      batches.push(allIds.slice(index, index + 100));
    }

    void Promise.resolve()
      .then(async () => {
        if (controller.signal.aborted) return;
        setLoading(true);
        setFailed(false);

        const results = await Promise.all(
          batches.map(async (batch) => {
            const params = new URLSearchParams();
            batch.forEach((id) => params.append("id", id));
            const response = await fetch("/api/cart/products?" + params.toString(), {
              cache: "no-store",
              signal: controller.signal,
            });
            if (!response.ok) throw new Error("Cart products could not be loaded.");
            return (await response.json()) as { items: CartProduct[] };
          }),
        );

        if (!controller.signal.aborted) {
          setProducts(results.flatMap((result) => result.items));
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [hydrated, idsKey, retry]);

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const subtotal = items.reduce((total, item) => {
    const product = productById.get(item.productId);
    if (!product || product.stockQuantity <= 0) return total;
    return total + finalPrice(product) * BigInt(Math.min(item.quantity, product.stockQuantity));
  }, BigInt(0));

  if (!hydrated || loading || syncStatus === "syncing") {
    return (
      <main className="mx-auto min-h-[70dvh] w-full max-w-4xl px-3 py-8 sm:px-6">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-[var(--surface)]" />
        <div className="mt-6 h-52 animate-pulse rounded-3xl bg-[var(--surface)]" />
        <div className="mt-3 h-32 animate-pulse rounded-3xl bg-[var(--surface)]" />
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] w-full max-w-4xl px-3 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black tracking-[0.14em] text-[var(--primary)]">NUVERA CART</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight">سبد خرید</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {new Intl.NumberFormat("fa-IR").format(items.reduce((sum, item) => sum + item.quantity, 0))} کالا در سبد
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-[11px] font-bold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-red-600"
          >
            <Trash2 size={14} /> خالی‌کردن سبد
          </button>
        )}
      </div>

      {syncStatus === "error" && (
        <section role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/60 bg-amber-50/70 px-4 py-3 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100">
          <div className="min-w-0">
            <p className="text-xs font-bold">همگام‌سازی سبد با حساب انجام نشد.</p>
            <p className="mt-1 text-[10px] leading-5">اقلام فعلاً در همین مرورگر نگه داشته شده‌اند؛ برای ادامه دوباره تلاش کنید.</p>
          </div>
          <button type="button" onClick={retrySync} className="min-h-9 shrink-0 rounded-lg border border-current/20 px-3 text-[11px] font-bold hover:bg-black/5 dark:hover:bg-white/5">
            تلاش دوباره
          </button>
        </section>
      )}

      {items.length === 0 ? (
        <section className="mt-7 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <ShoppingBag size={28} />
          </span>
          <h2 className="mt-4 text-lg font-black">سبد خرید شما خالی است</h2>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)]">از فروشگاه محصولات موردنظر خود را انتخاب کنید.</p>
          <Link href="/shop" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-6 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)]">
            مشاهدهٔ فروشگاه
          </Link>
        </section>
      ) : failed ? (
        <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
          <p className="text-sm font-bold">بارگذاری قیمت و موجودی محصولات انجام نشد.</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-4 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white"
          >
            تلاش دوباره
          </button>
        </section>
      ) : (
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="grid gap-3">
            {items.map((item) => {
              const product = productById.get(item.productId);
              if (!product) {
                return (
                  <article key={item.productId} className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold">این محصول دیگر در فروشگاه موجود نیست.</p>
                      <p className="mt-1 text-[11px] text-[var(--muted)]">برای ادامه، آن را از سبد حذف کنید.</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.productId)} aria-label="حذف محصول" className="grid size-9 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                      <Trash2 size={16} />
                    </button>
                  </article>
                );
              }

              const price = finalPrice(product);
              const outOfStock = product.stockQuantity <= 0;
              const overStock = item.quantity > product.stockQuantity;

              return (
                <article key={item.productId} className="flex min-w-0 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:gap-4 sm:p-4">
                  <Link href={"/products/" + product.slug} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-[var(--background)] sm:size-28">
                    {product.images?.[0] ? (
                      <Image src={product.images[0]} alt={product.title} fill unoptimized sizes="112px" className="object-contain p-2" />
                    ) : (
                      <span className="grid size-full place-items-center text-[10px] text-[var(--muted)]">بدون تصویر</span>
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[var(--primary-dark)]">{product.brand}</p>
                      <Link href={"/products/" + product.slug} className="mt-1 line-clamp-2 text-sm font-black leading-6 hover:text-[var(--primary-dark)]">{product.title}</Link>
                      <p className="mt-1 text-[10px] text-[var(--muted)]">{product.categoryName}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-black tabular-nums">{formatPrice(price.toString())} <span className="text-[10px] font-medium text-[var(--muted)]">تومان</span></p>
                        {outOfStock ? (
                          <p className="mt-1 text-[10px] font-bold text-red-600">ناموجود</p>
                        ) : overStock ? (
                          <p className="mt-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">موجودی فعلی: {new Intl.NumberFormat("fa-IR").format(product.stockQuantity)}</p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-9 items-center rounded-lg border border-[var(--border)] bg-[var(--background)]">
                          <button type="button" disabled={item.quantity <= 1} onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="کاهش تعداد" className="grid size-8 place-items-center text-[var(--muted)] disabled:opacity-30"><Minus size={13} /></button>
                          <span className="min-w-7 text-center text-xs font-black tabular-nums">{new Intl.NumberFormat("fa-IR").format(item.quantity)}</span>
                          <button type="button" disabled={outOfStock || item.quantity >= Math.min(99, product.stockQuantity)} onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="افزایش تعداد" className="grid size-8 place-items-center text-[var(--muted)] disabled:opacity-30"><Plus size={13} /></button>
                        </div>
                        <button type="button" onClick={() => removeItem(item.productId)} aria-label="حذف محصول" className="grid size-9 place-items-center rounded-lg text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 size={15} /></button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-24">
            <h2 className="text-sm font-black">خلاصهٔ سبد</h2>
            <div className="mt-4 flex items-center justify-between border-b border-[var(--border)] pb-4 text-xs">
              <span className="text-[var(--muted)]">جمع محصولات قابل تأمین</span>
              <span className="font-bold tabular-nums">{formatPrice(subtotal.toString())} تومان</span>
            </div>
            <p className="mt-4 text-[10px] leading-6 text-[var(--muted)]">
              قیمت و موجودی در زمان ثبت سفارش دوباره از سرور بررسی می‌شود. هزینهٔ ارسال در مرحلهٔ بعد مشخص خواهد شد.
            </p>
            <div className="mt-5 grid gap-2">
              <Link href="/checkout" className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)]">
                بررسی خرید و ارسال
              </Link>
              <Link href="/shop" className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)]">
                ادامهٔ خرید
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
