import { Suspense } from "react";
import { CheckCircle2, Truck } from "lucide-react";

import { requirePermission } from "@/lib/authorization";
import { db } from "@/lib/db";
import { shippingConfig } from "@/lib/db/store-schema";
import { eq } from "drizzle-orm";
import { updateShippingConfigAction } from "@/features/shipping/actions";

export const metadata = { title: "تنظیمات ارسال" };

type ShippingPageProps = {
  searchParams: Promise<{ updated?: string; error?: string }>;
};

export default function ShippingPage({ searchParams }: ShippingPageProps) {
  return (
    <Suspense fallback={<div className="mx-auto mt-8 h-96 max-w-3xl animate-pulse rounded-3xl bg-[var(--surface)]" />}>
      <ShippingSettings searchParams={searchParams} />
    </Suspense>
  );
}

async function ShippingSettings({ searchParams }: ShippingPageProps) {
  await requirePermission("shipping.manage");
  const [config] = await db
    .select()
    .from(shippingConfig)
    .where(eq(shippingConfig.id, "default"))
    .limit(1);
  const params = await searchParams;

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-4xl px-3 py-7 sm:px-6 sm:py-10">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_36px_rgba(90,48,64,0.045)] sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <Truck size={23} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black tracking-[0.16em] text-[var(--primary)]">STORE OPERATIONS</p>
            <h1 className="mt-1 text-xl font-black sm:text-2xl">تنظیمات ارسال</h1>
            <p className="mt-2 max-w-[62ch] text-xs leading-7 text-[var(--muted)] sm:text-sm">
              هزینه ارسال و آستانه ارسال رایگان را از این بخش تعیین کنید. تا زمان فعال‌سازی و ثبت تنظیمات، checkout اجازه ادامه خرید نمی‌دهد.
            </p>
          </div>
        </div>

        {params.updated === "1" && (
          <p role="status" className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 size={17} /> تنظیمات ارسال ذخیره شد.
          </p>
        )}
        {params.error && (
          <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {params.error === "validation"
              ? "مبلغ‌ها باید عدد صحیح و غیرمنفی باشند."
              : "ذخیره تنظیمات انجام نشد. دوباره تلاش کنید."}
          </p>
        )}

        <form action={updateShippingConfigAction} className="mt-7 grid gap-5">
          <label className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
            <input
              type="checkbox"
              name="isEnabled"
              defaultChecked={config?.isEnabled ?? false}
              className="mt-1 size-4 accent-[var(--primary)]"
            />
            <span className="min-w-0">
              <span className="block text-sm font-bold">فعال‌سازی محاسبه هزینه ارسال</span>
              <span className="mt-1 block text-xs leading-6 text-[var(--muted)]">
                تا زمانی که این گزینه فعال نباشد، مرحله checkout به‌عنوان آماده خرید نمایش داده نمی‌شود.
              </span>
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-bold">هزینه پایه ارسال (تومان)</span>
            <input
              name="feeToman"
              type="text"
              inputMode="numeric"
              dir="ltr"
              required
              maxLength={15}
              defaultValue={config?.feeToman.toString() ?? "0"}
              placeholder="مثلاً ۷۵۰۰۰"
              className="min-h-12 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm tabular-nums outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
            />
            <span className="text-[11px] leading-5 text-[var(--muted)]">عدد صحیح وارد کنید؛ صفر به معنی ارسال رایگان پایه است.</span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-bold">آستانه ارسال رایگان (تومان)</span>
            <input
              name="freeShippingThresholdToman"
              type="text"
              inputMode="numeric"
              dir="ltr"
              maxLength={15}
              defaultValue={config?.freeShippingThresholdToman?.toString() ?? ""}
              placeholder="اختیاری؛ خالی یعنی ارسال رایگان بر اساس آستانه نداریم"
              className="min-h-12 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm tabular-nums outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
            />
            <span className="text-[11px] leading-5 text-[var(--muted)]">وقتی جمع محصولات به این مبلغ برسد یا از آن بیشتر شود، هزینه ارسال صفر محاسبه می‌شود.</span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
            <p className="max-w-[44ch] text-[11px] leading-6 text-[var(--muted)]">
              تغییرات فقط از سمت سرور اعمال می‌شوند و در گزارش رویدادهای مدیریتی ثبت خواهند شد.
            </p>
            <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)]">
              ذخیره تنظیمات ارسال
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
