import { desc, eq } from "drizzle-orm";

import { requirePermission } from "@/lib/authorization";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { customerOrder, customerPayment } from "@/lib/db/store-schema";

export const metadata = { title: "پرداخت‌ها و تطبیق" };

const toman = new Intl.NumberFormat("fa-IR");
const rial = new Intl.NumberFormat("fa-IR");

const statusLabels: Record<string, string> = {
  REQUESTING: "درخواست به درگاه",
  REQUEST_UNKNOWN: "نتیجه درخواست نامشخص",
  PENDING: "در انتظار پرداخت",
  VERIFYING: "در حال تأیید",
  VERIFY_ERROR: "خطای تأیید",
  PAID: "پرداخت تأییدشده",
  PAID_REVIEW: "پرداخت نیازمند بررسی",
  FAILED: "رد درخواست درگاه",
  CANCELLED: "لغوشده",
};

const reviewStatuses = new Set(["REQUEST_UNKNOWN", "VERIFY_ERROR", "PAID_REVIEW"]);

function maskAuthority(value: string | null) {
  if (!value) return "—";
  if (value.length <= 12) return value.slice(0, 4) + "…";
  return value.slice(0, 7) + "…" + value.slice(-4);
}

function date(value: Date | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function AdminPaymentsPage() {
  await requirePermission("payments.read");

  const rows = await db
    .select({
      id: customerPayment.id,
      orderId: customerOrder.id,
      orderNumber: customerOrder.orderNumber,
      orderStatus: customerOrder.status,
      orderPaymentStatus: customerOrder.paymentStatus,
      buyerName: customerOrder.buyerName,
      buyerEmail: customerOrder.buyerEmail,
      provider: customerPayment.provider,
      environment: customerPayment.environment,
      status: customerPayment.status,
      amountToman: customerPayment.amountToman,
      amountRial: customerPayment.amountRial,
      authority: customerPayment.authority,
      referenceId: customerPayment.referenceId,
      providerCode: customerPayment.providerCode,
      providerMessage: customerPayment.providerMessage,
      requestedAt: customerPayment.requestedAt,
      verifiedAt: customerPayment.verifiedAt,
      actorEmail: user.email,
    })
    .from(customerPayment)
    .innerJoin(customerOrder, eq(customerPayment.orderId, customerOrder.id))
    .leftJoin(user, eq(customerPayment.userId, user.id))
    .orderBy(desc(customerPayment.createdAt))
    .limit(100);

  const reviewCount = rows.filter((row) => reviewStatuses.has(row.status)).length;

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
      <header className="mb-6">
        <p className="text-[10px] font-black tracking-[0.2em] text-[var(--primary)]">PAYMENT OPERATIONS</p>
        <h1 className="mt-2 text-2xl font-black">پرداخت‌ها و تطبیق</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--muted)]">
          تلاش‌های اخیر پرداخت، نتیجهٔ تأیید درگاه و سفارش مرتبط. این صفحه فقط خواندنی است؛
          وضعیت پرداخت موفق فقط از پاسخ verify سروری ثبت می‌شود.
        </p>
      </header>

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--muted)]">تلاش‌های اخیر</p>
          <p className="mt-2 text-2xl font-black tabular-nums">{toman.format(rows.length)}</p>
        </article>
        <article className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-xs text-[var(--muted)]">نیازمند بررسی دستی</p>
          <p className="mt-2 text-2xl font-black tabular-nums">{toman.format(reviewCount)}</p>
        </article>
        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--muted)]">دامنهٔ فهرست</p>
          <p className="mt-2 text-sm font-black">۱۰۰ تلاش آخر</p>
        </article>
      </section>

      {reviewCount > 0 && (
        <div role="alert" className="mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs leading-6">
          برخی پرداخت‌ها نتیجهٔ قطعی خودکار ندارند یا پس از آزادشدن موجودی تأیید شده‌اند.
          پیش از هر اقدام، شناسهٔ پیگیری را در پنل درگاه تطبیق دهید؛ این صفحه عمداً امکان تغییر دستی وضعیت به Paid ندارد.
        </div>
      )}

      <section className="grid gap-3">
        {rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center">
            <h2 className="text-sm font-black">هنوز تلاش پرداختی ثبت نشده است</h2>
            <p className="mt-2 text-xs text-[var(--muted)]">پس از فعال‌شدن امن درگاه و ثبت اولین تلاش، سوابق اینجا نمایش داده می‌شوند.</p>
          </div>
        ) : (
          rows.map((row) => {
            const needsReview = reviewStatuses.has(row.status);
            return (
              <article
                key={row.id}
                className={[
                  "rounded-2xl border bg-[var(--surface)] p-4 shadow-sm sm:p-5",
                  needsReview ? "border-amber-500/35" : "border-[var(--border)]",
                ].join(" ")}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-[var(--muted)]">ORDER</p>
                    <h2 className="mt-1 text-sm font-black">{row.orderNumber}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">{row.buyerName} · {row.buyerEmail}</p>
                  </div>
                  <span className={[
                    "rounded-full border px-3 py-1.5 text-[11px] font-bold",
                    needsReview
                      ? "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                      : row.status === "PAID"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]",
                  ].join(" ")}>
                    {statusLabels[row.status] ?? row.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl bg-[var(--background)] p-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-[var(--muted)]">مبلغ</p>
                    <p className="mt-1 font-black tabular-nums">{toman.format(row.amountToman)} تومان</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">معادل ریالی</p>
                    <p className="mt-1 font-bold tabular-nums">{rial.format(row.amountRial)} ریال</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">محیط درگاه</p>
                    <p className="mt-1 font-bold">{row.provider} · {row.environment}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">وضعیت سفارش</p>
                    <p className="mt-1 font-bold">{row.orderStatus} · {row.orderPaymentStatus}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">Authority</p>
                    <p className="mt-1 font-mono" dir="ltr">{maskAuthority(row.authority)}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">شناسهٔ پیگیری</p>
                    <p className="mt-1 font-mono" dir="ltr">{row.referenceId ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">کد پاسخ درگاه</p>
                    <p className="mt-1 font-mono" dir="ltr">{row.providerCode ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">درخواست / تأیید</p>
                    <p className="mt-1 font-bold">{date(row.requestedAt)}</p>
                    <p className="mt-1 text-[var(--muted)]">{date(row.verifiedAt)}</p>
                  </div>
                </div>

                {row.providerMessage && (
                  <p className="mt-3 break-words text-xs leading-6 text-[var(--muted)]">
                    پاسخ ثبت‌شده: {row.providerMessage}
                  </p>
                )}
                <p className="mt-3 text-[10px] text-[var(--muted)]">
                  شناسهٔ تلاش: <span className="font-mono" dir="ltr">{row.id}</span>
                </p>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
