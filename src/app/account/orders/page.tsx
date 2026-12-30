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
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">ORDER HISTORY</p>
        <h1 className="mt-1 text-2xl font-black">سفارش‌های من</h1>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          سفارش‌های ثبت‌شده، وضعیت پرداخت و مراحل ارسال در این بخش نمایش داده می‌شوند.
        </p>
      </div>

      <section className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center sm:py-16">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
          <PackageSearch size={30} strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 text-lg font-bold">هنوز سفارشی ثبت نشده است</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
          بعد از تکمیل خرید، جزئیات سفارش، فاکتور، وضعیت پرداخت و کد پیگیری ارسال را همین‌جا می‌بینید.
        </p>
        <Link href="/shop" className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)]">
          <ShoppingBag size={16} /> مشاهده فروشگاه <ArrowLeft size={15} />
        </Link>
      </section>
    </div>
  );
}
