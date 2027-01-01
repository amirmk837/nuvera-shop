import Image from "next/image";
import Link from "next/link";
import { ImageOff, Sparkles } from "lucide-react";

import { AddToCartButton } from "@/features/cart/components/add-to-cart-button";

type ProductCardData = {
  id: string;
  title: string;
  slug: string;
  brand: string;
  shortDescription: string | null;
  priceToman: bigint;
  discountedPriceToman: bigint | null;
  stockQuantity: number;
  images: string[] | null;
  isFeatured: boolean;
  categoryName: string;
};

const toman = new Intl.NumberFormat("fa-IR");

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images?.[0];
  const discounted =
    product.discountedPriceToman !== null &&
    product.discountedPriceToman < product.priceToman;
  const currentPrice = discounted
    ? product.discountedPriceToman!
    : product.priceToman;

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_6px_24px_rgba(90,48,64,0.035)] transition duration-200 hover:-translate-y-1 hover:border-[var(--primary)]/40 hover:shadow-[0_16px_38px_rgba(90,48,64,0.09)]">
      <Link
        href={"/products/" + product.slug}
        aria-label={"مشاهدهٔ " + product.title}
        className="block min-w-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--primary)]"
      >
        <div className="relative aspect-[4/4.35] overflow-hidden bg-[var(--background)]">
          {image ? (
            <Image
              src={image}
              alt={product.title}
              fill
              unoptimized
              sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 22vw"
              className="object-contain p-4 transition duration-500 group-hover:scale-[1.035] sm:p-5"
            />
          ) : (
            <div className="grid size-full place-items-center text-[var(--muted)]">
              <ImageOff size={30} strokeWidth={1.4} />
            </div>
          )}
          {discounted && (
            <span className="absolute right-3 top-3 rounded-full bg-[var(--primary)] px-2.5 py-1 text-[10px] font-black text-white shadow-sm">
              تخفیف
            </span>
          )}
          {product.isFeatured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-2.5 py-1 text-[10px] font-bold text-[var(--primary-dark)] backdrop-blur">
              <Sparkles size={11} /> منتخب
            </span>
          )}
          {product.stockQuantity <= 0 && (
            <span className="absolute inset-x-0 bottom-0 bg-[var(--foreground)]/75 px-3 py-2 text-center text-[11px] font-bold text-[var(--surface)] backdrop-blur-sm">
              ناموجود
            </span>
          )}
        </div>

        <div className="grid min-w-0 gap-2 p-3.5 sm:p-4">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="truncate text-[10px] font-bold text-[var(--primary-dark)]">
              {product.brand}
            </span>
            <span className="shrink-0 text-[10px] text-[var(--muted)]">
              {product.categoryName}
            </span>
          </div>
          <h2 className="min-h-12 break-words text-[13px] font-black leading-6 text-[var(--foreground)] sm:text-sm">
            {product.title}
          </h2>
          {product.shortDescription && (
            <p className="line-clamp-2 min-h-10 text-[11px] leading-5 text-[var(--muted)]">
              {product.shortDescription}
            </p>
          )}
          <div className="mt-1 border-t border-[var(--border)] pt-3">
            {discounted && (
              <p className="text-[10px] text-[var(--muted)] line-through">
                {toman.format(product.priceToman)} تومان
              </p>
            )}
            <p className="text-sm font-black tabular-nums text-[var(--foreground)]">
              {toman.format(currentPrice)}{" "}
              <span className="text-[10px] font-medium text-[var(--muted)]">
                تومان
              </span>
            </p>
            {product.stockQuantity > 0 && (
              <p className="mt-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                آمادهٔ سفارش
              </p>
            )}
          </div>
        </div>
      </Link>
      <div className="mt-auto px-3.5 pb-3.5 sm:px-4 sm:pb-4">
        <AddToCartButton productId={product.id} disabled={product.stockQuantity <= 0} compact />
      </div>
    </article>
  );
}
