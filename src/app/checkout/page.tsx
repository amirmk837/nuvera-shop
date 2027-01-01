import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowRight, MapPin, PackageCheck, ShieldCheck, Truck } from "lucide-react";

import { getCurrentSession } from "@/lib/auth-session";
import { getCheckoutQuote } from "@/features/checkout/quote";
import { ZarinpalCheckoutButton } from "@/features/checkout/components/zarinpal-checkout-button";

export const metadata = { title: "بررسی خرید" };


const toman = new Intl.NumberFormat("fa-IR");
const paymentEnabled =
  process.env.CHECKOUT_ORDER_CREATION_ENABLED === "true" &&
  process.env.ZARINPAL_PAYMENTS_ENABLED === "true";

function money(value: string | null) {
  return value === null ? "—" : toman.format(BigInt(value)) + " تومان";
}

const issueText: Record<string, string> = {
  CART_EMPTY: "سبد خرید خالی است.",
  PROFILE_INCOMPLETE: "نام، نام خانوادگی یا شماره موبایل حساب کامل نیست.",
  ADDRESS_REQUIRED: "یک نشانی فعال برای ارسال ثبت نشده است.",
  SHIPPING_NOT_CONFIGURED: "هزینه ارسال هنوز توسط مدیریت فروشگاه تنظیم نشده است.",
  PRODUCT_UNAVAILABLE: "یک یا چند محصول دیگر قابل خرید نیستند.",
  INSUFFICIENT_STOCK: "موجودی فعلی برای تعداد درخواستی بعضی محصولات کافی نیست.",
};

async function CheckoutContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  if (session.user.role !== "customer") redirect("/account");

  const quote = await getCheckoutQuote(session.user.id);

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] w-full max-w-5xl px-3 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black tracking-[0.16em] text-[var(--primary)]">NUVERA CHECKOUT</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">بررسی خرید</h1>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)] sm:text-sm">
            قیمت، موجودی و اطلاعات ارسال از حساب و پایگاه داده فروشگاه خوانده می‌شوند.
          </p>
        </div>
        <Link href="/cart" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-xs font-bold text-[var(--muted)] transition hover:border-[var(--primary)] hover:text-[var(--primary-dark)]">
          <ArrowRight size={15} /> بازگشت به سبد
        </Link>
      </div>

      {quote.issues.length > 0 && (
        <section className="mt-6 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20 sm:p-5">
          <h2 className="text-sm font-black text-amber-950 dark:text-amber-100">برای ادامه این موارد باید تکمیل شوند</h2>
          <ul className="mt-3 grid gap-2 text-xs leading-6 text-amber-900 dark:text-amber-100">
            {quote.issues.map((issue) => (
              <li key={issue}>• {issueText[issue] ?? issue}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {quote.issues.includes("PROFILE_INCOMPLETE") && (
              <Link href="/account/profile" className="rounded-lg border border-amber-700/20 px-3 py-2 text-[11px] font-bold">تکمیل پروفایل</Link>
            )}
            {quote.issues.includes("ADDRESS_REQUIRED") && (
              <Link href="/account/addresses" className="rounded-lg border border-amber-700/20 px-3 py-2 text-[11px] font-bold">ثبت نشانی</Link>
            )}
            {(quote.issues.includes("CART_EMPTY") || quote.issues.includes("PRODUCT_UNAVAILABLE") || quote.issues.includes("INSUFFICIENT_STOCK")) && (
              <Link href="/cart" className="rounded-lg border border-amber-700/20 px-3 py-2 text-[11px] font-bold">بررسی سبد خرید</Link>
            )}
          </div>
        </section>
      )}

      <div className="mt-6 grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-4">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[var(--primary)]" />
              <h2 className="text-sm font-black">اطلاعات خریدار</h2>
            </div>
            {quote.customer ? (
              <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div><dt className="text-[var(--muted)]">نام و نام خانوادگی</dt><dd className="mt-1 font-bold">{quote.customer.firstName} {quote.customer.lastName}</dd></div>
                <div><dt className="text-[var(--muted)]">شماره موبایل</dt><dd className="mt-1 font-bold" dir="ltr">{quote.customer.contactPhone || "ثبت نشده"}</dd></div>
              </dl>
            ) : (
              <p className="mt-3 text-xs text-[var(--muted)]">اطلاعات حساب در دسترس نیست.</p>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[var(--primary)]" />
              <h2 className="text-sm font-black">نشانی ارسال</h2>
              {quote.address && <span className="mr-auto rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary-dark)]">نشانی پیش‌فرض</span>}
            </div>
            {quote.address ? (
              <div className="mt-4 space-y-2 text-xs leading-6">
                <p className="font-bold">{quote.address.recipientName} · <span dir="ltr">{quote.address.phoneNumber}</span></p>
                <p>{quote.address.province}، {quote.address.city}، {quote.address.addressLine}</p>
                <p className="text-[var(--muted)]">کد پستی: {quote.address.postalCode}{quote.address.buildingNumber ? " · پلاک " + quote.address.buildingNumber : ""}{quote.address.unit ? " · واحد " + quote.address.unit : ""}</p>
                {quote.address.deliveryNote && <p className="text-[var(--muted)]">توضیحات: {quote.address.deliveryNote}</p>}
                <Link href="/account/addresses" className="inline-flex pt-1 text-[11px] font-bold text-[var(--primary-dark)] underline underline-offset-4">ویرایش نشانی</Link>
              </div>
            ) : (
              <Link href="/account/addresses" className="mt-3 inline-flex text-xs font-bold text-[var(--primary-dark)]">ثبت نشانی ارسال</Link>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <PackageCheck size={18} className="text-[var(--primary)]" />
              <h2 className="text-sm font-black">محصولات</h2>
            </div>
            <div className="mt-4 grid gap-3">
              {quote.items.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">سبد خرید خالی است.</p>
              ) : quote.items.map((item) => (
                <article key={item.productId} className="flex min-w-0 items-start justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="break-words text-xs font-bold">{item.title ?? "محصول ناموجود"}</p>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">تعداد: {toman.format(item.quantity)}</p>
                    {item.issue && (
                      <p className="mt-1 text-[10px] font-bold text-red-600">
                        {issueText[item.issue]}
                        {item.availableQuantity !== null ? " (موجودی: " + toman.format(item.availableQuantity) + ")" : ""}
                      </p>
                    )}
                  </div>
                  <p className="shrink-0 text-xs font-bold tabular-nums">{money(item.lineTotalToman)}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <Truck size={18} className="text-[var(--primary)]" />
            <h2 className="text-sm font-black">خلاصه پیش‌فاکتور</h2>
          </div>
          <div className="mt-5 grid gap-4 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted)]">جمع محصولات</span>
              <strong className="tabular-nums">{money(quote.subtotalToman)}</strong>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted)]">هزینه ارسال</span>
              <strong className="tabular-nums">{money(quote.shippingFeeToman)}</strong>
            </div>
            {quote.freeShippingReached && (
              <p className="rounded-lg bg-[var(--surface-soft)] px-3 py-2 text-[10px] font-bold text-[var(--primary-dark)]">ارسال رایگان بر اساس آستانه تعیین‌شده اعمال شده است.</p>
            )}
            <div className="border-t border-[var(--border)] pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-black">مبلغ نهایی</span>
                <strong className="text-base font-black tabular-nums">{money(quote.totalToman)}</strong>
              </div>
            </div>
          </div>
          {paymentEnabled && quote.issues.length === 0 ? (
            <ZarinpalCheckoutButton />
          ) : (
            <p className="mt-5 rounded-xl bg-[var(--background)] p-3 text-[10px] leading-6 text-[var(--muted)]">
              {paymentEnabled
                ? "برای ادامه خرید، ابتدا موارد ناقص بالا را اصلاح کنید."
                : "درگاه پرداخت این فروشگاه هنوز فعال نشده است؛ در حال حاضر امکان ثبت خرید واقعی وجود ندارد."}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <main className="mx-auto min-h-[70dvh] w-full max-w-5xl px-3 py-8 sm:px-6">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-[var(--surface)]" />
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="h-80 animate-pulse rounded-2xl bg-[var(--surface)]" />
          <div className="h-72 animate-pulse rounded-2xl bg-[var(--surface)]" />
        </div>
      </main>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
