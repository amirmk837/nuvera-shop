import { Suspense } from "react";
import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { customerOrder, customerPayment } from "@/lib/db/store-schema";
import { ResumeZarinpalPaymentButton } from "@/features/payments/components/resume-zarinpal-payment-button";

export const metadata = { title: "نتیجه پرداخت" };

const amount = new Intl.NumberFormat("fa-IR");
const paymentEnabled =
  process.env.CHECKOUT_ORDER_CREATION_ENABLED === "true" &&
  process.env.ZARINPAL_PAYMENTS_ENABLED === "true";

const statusCopy: Record<string, { title: string; description: string }> = {
  PAID: {
    title: "پرداخت تأیید شد",
    description: "تأیید پرداخت از سمت سرور انجام شده است. وضعیت سفارش در حساب شما قابل پیگیری خواهد بود.",
  },
  PAID_REVIEW: {
    title: "پرداخت دریافت شد؛ بررسی سفارش لازم است",
    description: "پرداخت تأیید شده اما مهلت رزرو موجودی گذشته است. سفارش برای بررسی دستی ثبت شده و تا تعیین تکلیف، آماده ارسال محسوب نمی‌شود.",
  },
  CANCELLED: {
    title: "پرداخت انجام نشد",
    description: "درگاه پرداخت را تکمیل نکرده‌اید یا پرداخت لغو شده است. تا زمانی که verify موفق نشود، سفارش پرداخت‌شده محسوب نمی‌شود.",
  },
  VERIFY_ERROR: {
    title: "تأیید پرداخت هنوز کامل نشده است",
    description: "پاسخ نهایی درگاه دریافت یا تأیید نشد. از پرداخت مجدد خودداری کنید و وضعیت سفارش را دوباره بررسی کنید.",
  },
  VERIFY_PENDING: {
    title: "در حال بررسی پرداخت",
    description: "درخواست تأیید در حال پردازش است. از پرداخت مجدد خودداری کنید و چند لحظه بعد وضعیت سفارش را تازه‌سازی کنید.",
  },
  PAYMENT_FAILED: {
    title: "درخواست پرداخت به درگاه نرسید",
    description: "برای این تلاش authority پرداخت ثبت نشده است. می‌توانید با همان سفارش، تلاش پرداخت تازه‌ای ایجاد کنید.",
  },
  PAYMENT_REQUEST_UNKNOWN: {
    title: "نتیجه درخواست درگاه نامشخص است",
    description: "ارتباط با زرین‌پال پیش از دریافت نتیجه قطع شد. ممکن است درخواست درگاه ثبت شده باشد؛ برای جلوگیری از پرداخت تکراری، تلاش تازه غیرفعال است و این مورد باید در پنل مدیر با درگاه تطبیق داده شود.",
  },
  INVALID_CALLBACK: {
    title: "اطلاعات بازگشت معتبر نیست",
    description: "نتیجه از اطلاعات ذخیره‌شده سفارش خوانده می‌شود؛ پارامترهای مرورگر به‌تنهایی نشانه پرداخت موفق نیستند.",
  },
  EXPIRED: {
    title: "مهلت پرداخت سفارش پایان یافته است",
    description: "رزرو موجودی آزاد شده است. برای خرید، باید سبد را دوباره بررسی و سفارش تازه‌ای ثبت کنید.",
  },
};

type PageProps = {
  searchParams: Promise<{ orderId?: string; state?: string }>;
};

export default function CheckoutResultPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<CheckoutResultFallback />}>
      <CheckoutResultContent searchParams={searchParams} />
    </Suspense>
  );
}

function CheckoutResultFallback() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-2xl items-center px-3 py-10 sm:px-6">
      <section
        aria-label="در حال دریافت نتیجه پرداخت"
        className="w-full animate-pulse rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8"
      >
        <div className="h-3 w-32 rounded bg-[var(--background)]" />
        <div className="mt-5 h-8 w-2/3 rounded bg-[var(--background)]" />
        <div className="mt-4 h-16 rounded bg-[var(--background)]" />
        <div className="mt-7 h-20 rounded-2xl bg-[var(--background)]" />
      </section>
    </main>
  );
}

async function CheckoutResultContent({ searchParams }: PageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const params = await searchParams;
  const orderId = params.orderId ?? "";
  const [order] = orderId
    ? await db
        .select({
          id: customerOrder.id,
          orderNumber: customerOrder.orderNumber,
          status: customerOrder.status,
          paymentStatus: customerOrder.paymentStatus,
          totalToman: customerOrder.totalToman,
          paidAt: customerOrder.paidAt,
          expiresAt: customerOrder.expiresAt,
          inventoryReleasedAt: customerOrder.inventoryReleasedAt,
        })
        .from(customerOrder)
        .where(
          and(
            eq(customerOrder.id, orderId),
            eq(customerOrder.userId, session.user.id),
          ),
        )
        .limit(1)
    : [];

  const [payment] = order
    ? await db
        .select({
          status: customerPayment.status,
          referenceId: customerPayment.referenceId,
          providerCode: customerPayment.providerCode,
        })
        .from(customerPayment)
        .where(eq(customerPayment.orderId, order.id))
        .orderBy(desc(customerPayment.createdAt))
        .limit(1)
    : [];

  const state = order
    ? order.status === "EXPIRED"
      ? "EXPIRED"
      : payment?.status === "PAID_REVIEW" || order.paymentStatus === "PAID_REVIEW"
        ? "PAID_REVIEW"
        : payment?.status === "PAID" || order.paymentStatus === "PAID"
          ? "PAID"
          : payment?.status === "VERIFYING"
            ? "VERIFY_PENDING"
            : payment?.status === "VERIFY_ERROR"
              ? "VERIFY_ERROR"
              : payment?.status === "CANCELLED"
                ? "CANCELLED"
                : payment?.status === "FAILED"
                  ? "PAYMENT_FAILED"
                  : payment?.status === "REQUESTING"
                    ? "VERIFY_PENDING"
                    : "VERIFY_ERROR"
    : (params.state ?? "INVALID_CALLBACK").toUpperCase();

  const copy = statusCopy[state] ?? statusCopy.INVALID_CALLBACK;

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-2xl items-center px-3 py-10 sm:px-6">
      <section className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <p className="text-[10px] font-black tracking-[0.16em] text-[var(--primary)]">NUVERA PAYMENT</p>
        <h1 className="mt-3 text-xl font-black sm:text-2xl">{copy.title}</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{copy.description}</p>

        {order && (
          <dl className="mt-6 grid gap-4 rounded-2xl bg-[var(--background)] p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[var(--muted)]">شماره سفارش</dt>
              <dd className="mt-1 font-black">{order.orderNumber}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">مبلغ سفارش</dt>
              <dd className="mt-1 font-black tabular-nums">{amount.format(order.totalToman)} تومان</dd>
            </div>
            {payment?.referenceId && (
              <div>
                <dt className="text-[var(--muted)]">شناسه پیگیری درگاه</dt>
                <dd className="mt-1 font-black tabular-nums" dir="ltr">{payment.referenceId}</dd>
              </div>
            )}
            <div>
              <dt className="text-[var(--muted)]">وضعیت ثبت‌شده</dt>
              <dd className="mt-1 font-black">{order.status}</dd>
            </div>
          </dl>
        )}

        {order &&
          paymentEnabled &&
          order.status === "PENDING_PAYMENT" &&
          order.inventoryReleasedAt === null &&
          order.expiresAt > new Date() &&
          payment?.status === "PENDING" && (
            <ResumeZarinpalPaymentButton orderId={order.id} mode="resume" />
          )}
        {order &&
          paymentEnabled &&
          order.status === "PENDING_PAYMENT" &&
          order.inventoryReleasedAt === null &&
          order.expiresAt > new Date() &&
          (payment?.status === "CANCELLED" || payment?.status === "FAILED") && (
            <ResumeZarinpalPaymentButton orderId={order.id} mode="retry" />
          )}
        {payment?.status === "VERIFY_ERROR" && (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-6">
            تأیید از درگاه پاسخ قطعی نداد. برای جلوگیری از پرداخت تکراری، تلاش تازه‌ای آغاز نکنید؛ ابتدا وضعیت همین سفارش باید دوباره verify یا دستی بررسی شود.
          </p>
        )}

        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/account" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-5 text-xs font-black text-white">
            حساب کاربری
          </Link>
          <Link href="/shop" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-5 text-xs font-bold">
            بازگشت به فروشگاه
          </Link>
        </div>
      </section>
    </main>
  );
}
