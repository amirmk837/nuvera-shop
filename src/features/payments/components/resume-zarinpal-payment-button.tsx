"use client";

import { useState } from "react";

type Props = {
  orderId: string;
  mode: "resume" | "retry";
};

export function ResumeZarinpalPaymentButton({ orderId, mode }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function continuePayment() {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      const response = await fetch(
        "/api/checkout/orders/" + encodeURIComponent(orderId) + "/payment",
        {
          method: mode === "resume" ? "GET" : "POST",
          headers:
            mode === "retry"
              ? {
                  "Content-Type": "application/json",
                  "Idempotency-Key": crypto.randomUUID(),
                }
              : undefined,
          cache: "no-store",
        },
      );
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        paymentUrl?: string;
      };

      if (!response.ok) {
        const messages: Record<string, string> = {
          PAYMENT_NOT_READY: "درگاه پرداخت هنوز برای این محیط فعال نشده است.",
          NO_PENDING_PAYMENT: "تلاش پرداخت فعالی برای ادامه وجود ندارد.",
          ORDER_EXPIRED: "مهلت رزرو سفارش پایان یافته است.",
          PAYMENT_ATTEMPT_IN_PROGRESS: "درخواست قبلی هنوز در حال پردازش است.",
        };
        throw new Error(messages[body.error ?? ""] ?? "ادامه پرداخت انجام نشد.");
      }

      if (typeof body.paymentUrl !== "string") {
        throw new Error("نشانی ادامه پرداخت از سرور دریافت نشد.");
      }
      const destination = new URL(body.paymentUrl);
      if (
        destination.protocol !== "https:" ||
        !["www.zarinpal.com", "sandbox.zarinpal.com"].includes(destination.hostname)
      ) {
        throw new Error("نشانی درگاه معتبر نیست.");
      }
      window.location.assign(destination.toString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ادامه پرداخت انجام نشد.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={continuePayment}
        disabled={busy}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-xs font-black text-white disabled:opacity-50"
      >
        {busy
          ? "در حال اتصال به درگاه…"
          : mode === "resume"
            ? "ادامه پرداخت قبلی"
            : "تلاش دوباره برای پرداخت"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
