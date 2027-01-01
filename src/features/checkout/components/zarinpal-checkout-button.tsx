"use client";

import { useRef, useState } from "react";

type Props = {
  disabled?: boolean;
};

type ApiError = { error?: string; message?: string };

export function ZarinpalCheckoutButton({ disabled = false }: Props) {
  const orderIdRef = useRef<string | null>(null);
  const orderIdempotencyKeyRef = useRef<string | null>(null);
  const paymentIdempotencyKeyRef = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function readJson(response: Response) {
    return (await response.json().catch(() => ({}))) as Record<string, unknown>;
  }

  async function beginPayment() {
    if (busy || disabled) return;
    setBusy(true);
    setMessage("");

    try {
      if (!orderIdRef.current) {
        orderIdempotencyKeyRef.current ??= crypto.randomUUID();
        const orderResponse = await fetch("/api/checkout/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": orderIdempotencyKeyRef.current,
          },
          cache: "no-store",
        });
        const orderBody = await readJson(orderResponse);
        if (!orderResponse.ok || typeof orderBody.order !== "object" || !orderBody.order) {
          const issue = (orderBody as ApiError).error ?? "ORDER_CREATION_FAILED";
          throw new Error(orderMessage(issue));
        }
        const createdOrder = orderBody.order as { id?: unknown };
        if (typeof createdOrder.id !== "string") {
          throw new Error("پاسخ ثبت سفارش معتبر نبود.");
        }
        orderIdRef.current = createdOrder.id;
      }

      paymentIdempotencyKeyRef.current ??= crypto.randomUUID();
      const paymentResponse = await fetch(
        "/api/checkout/orders/" + encodeURIComponent(orderIdRef.current) + "/payment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": paymentIdempotencyKeyRef.current,
          },
          cache: "no-store",
        },
      );
      const paymentBody = await readJson(paymentResponse);

      if (!paymentResponse.ok) {
        const issue = (paymentBody as ApiError).error ?? "PAYMENT_START_FAILED";
        if (
          issue !== "PAYMENT_ATTEMPT_IN_PROGRESS" &&
          issue !== "ORDER_EXPIRED"
        ) {
          paymentIdempotencyKeyRef.current = null;
        }
        throw new Error(paymentMessage(issue));
      }

      const paymentUrl = paymentBody.paymentUrl;
      if (typeof paymentUrl !== "string") {
        throw new Error("نشانی انتقال به درگاه در پاسخ سرور وجود ندارد.");
      }

      // Only navigate to the provider URL returned by the authenticated server.
      const destination = new URL(paymentUrl);
      if (
        destination.protocol !== "https:" ||
        !["www.zarinpal.com", "sandbox.zarinpal.com"].includes(destination.hostname)
      ) {
        throw new Error("نشانی درگاه معتبر نیست.");
      }
      window.location.assign(destination.toString());
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "شروع پرداخت انجام نشد. دوباره تلاش کنید.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        disabled={busy || disabled}
        onClick={beginPayment}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-black text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "در حال اتصال امن به درگاه…" : "ثبت سفارش و پرداخت با زرین‌پال"}
      </button>
      {message && (
        <p role="alert" className="mt-3 text-xs leading-6 text-red-600">
          {message}
        </p>
      )}
      <p className="mt-3 text-[10px] leading-6 text-[var(--muted)]">
        مبلغ نهایی از پیش‌فاکتور سرور محاسبه می‌شود. سفارش تنها پس از تأیید پرداخت توسط سرور، پرداخت‌شده خواهد شد.
      </p>
    </div>
  );
}

function orderMessage(code: string) {
  const messages: Record<string, string> = {
    PROFILE_INCOMPLETE: "ابتدا اطلاعات پروفایل را کامل کنید.",
    ADDRESS_REQUIRED: "ابتدا نشانی پیش‌فرض ارسال را ثبت کنید.",
    SHIPPING_NOT_CONFIGURED: "تنظیمات ارسال هنوز آماده نیست.",
    CART_EMPTY: "سبد خرید خالی است.",
    PRODUCT_UNAVAILABLE: "یکی از محصولات دیگر قابل خرید نیست.",
    INSUFFICIENT_STOCK: "موجودی برای تعداد درخواستی کافی نیست.",
    CHECKOUT_NOT_READY: "ثبت سفارش هنوز فعال نشده است.",
  };
  return messages[code] ?? "ثبت سفارش انجام نشد. سبد و اطلاعات ارسال را دوباره بررسی کنید.";
}

function paymentMessage(code: string) {
  const messages: Record<string, string> = {
    PAYMENT_NOT_READY: "درگاه پرداخت هنوز برای این محیط فعال نشده است.",
    PAYMENT_PROVIDER_NOT_CONFIGURED: "تنظیمات امن زرین‌پال کامل نیست.",
    PAYMENT_PROVIDER_ERROR: "زرین‌پال درخواست پرداخت را نپذیرفت. می‌توانید دوباره تلاش کنید.",
    PAYMENT_ATTEMPT_IN_PROGRESS: "درخواست پرداخت قبلی هنوز در حال پردازش است؛ چند لحظه بعد وضعیت را بررسی کنید.",
    PAYMENT_REQUEST_UNKNOWN: "نتیجه درخواست به درگاه نامشخص است؛ برای جلوگیری از برداشت تکراری، پرداخت تازه آغاز نمی‌شود و باید ابتدا تطبیق انجام شود.",
    PAYMENT_ALREADY_RECEIVED: "برای این سفارش پرداخت ثبت شده است.",
    ORDER_EXPIRED: "مهلت رزرو سفارش تمام شده است. سبد خرید را دوباره بررسی کنید.",
    ORDER_NOT_PAYABLE: "این سفارش دیگر قابل پرداخت نیست.",
    IDEMPOTENCY_KEY_REUSED: "تلاش قبلی با همین شناسه قابل تکرار نیست؛ صفحه را تازه‌سازی کنید.",
  };
  return messages[code] ?? "شروع پرداخت انجام نشد. دوباره تلاش کنید.";
}
