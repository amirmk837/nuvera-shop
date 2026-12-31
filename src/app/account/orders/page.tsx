import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, PackageSearch, ShoppingBag } from "lucide-react";

import { requireCustomer } from "@/features/account/access";

export const metadata = { title: "سفارش‌های من" };

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <OrdersContent />
    </Suspense>
  );
}

async function OrdersContent() {
  await requireCustomer();

  return (
    <div className="grid min-w-0 gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">ORDER HISTORY</p>
        <h1 className="mt-1 text-[clamp(1.45rem,3vw,2rem)] font-black leading-[1.5] tracking-tight">سفارش‌های من</h1>
        <p className="mt-2 max-w-[58ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm sm:leading-8">
          سفارش‌های ثبت‌شده، وضعیت پرداخت و مراحل ارسال در این بخش نمایش داده می‌شوند.
        </p>
      </div>

      <section className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center sm:py-16">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
          <PackageSearch size={30} strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 text-[clamp(1rem,2vw,1.2rem)] font-bold leading-7 text-pretty">هنوز سفارشی ثبت نشده است</h2>
        <p className="mx-auto mt-2 max-w-[44ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm">
          بعد از تکمیل خرید، جزئیات سفارش، فاکتور، وضعیت پرداخت و کد پیگیری ارسال را همین‌جا می‌بینید.
        </p>
        <Link href="/" className="mt-6 inline-flex min-h-11 max-w-full flex-wrap items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[13px] font-bold sm:px-5 sm:text-sm text-white transition hover:bg-[var(--primary-dark)]">
          <ShoppingBag size={16} /> بازگشت به فروشگاه <ArrowLeft size={15} />
        </Link>
      </section>
    </div>
  );
}
