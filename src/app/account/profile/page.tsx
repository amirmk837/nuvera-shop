import { Suspense } from "react";
import { CheckCircle2, Mail, ShieldCheck, UserRound } from "lucide-react";

import { requireCustomer } from "@/features/account/access";
import { ProfileForm } from "@/features/account/components/profile-form";

export const metadata = { title: "اطلاعات شخصی" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ProfileContent />
    </Suspense>
  );
}

function PageFallback() {
  return (
    <div className="grid animate-pulse gap-4">
      <div className="h-28 rounded-2xl bg-[var(--surface)]" />
      <div className="h-80 rounded-2xl bg-[var(--surface)]" />
    </div>
  );
}

async function ProfileContent() {
  const customer = await requireCustomer();
  const nameParts = customer.name.trim().split(/\s+/);
  const firstName = customer.firstName || nameParts[0] || "";
  const lastName = customer.lastName || nameParts.slice(1).join(" ");

  return (
    <div className="grid gap-5">
      <header>
        <p className="text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">YOUR PROFILE</p>
        <h1 className="mt-1 text-[clamp(1.5rem,3vw,2rem)] font-black leading-[1.5] tracking-tight text-pretty">اطلاعات شخصی</h1>
        <p className="mt-2 max-w-[62ch] text-[clamp(.84rem,1vw,.95rem)] leading-7 text-pretty text-[var(--muted)] sm:leading-8">
          اطلاعات تماس خود را به‌روز نگه دارید تا در زمان خرید و تحویل سفارش، همه‌چیز دقیق و بدون دردسر پیش برود.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_8px_28px_rgba(90,48,64,0.035)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <Mail size={19} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[13px] font-black sm:text-sm">ایمیل حساب</h2>
              <p className="mt-1 text-[11px] text-[var(--muted)]">شناسهٔ ورود شما به نوورا</p>
            </div>
          </div>
          {customer.emailVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 size={14} /> ایمیل تأیید شده
            </span>
          ) : (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
              تأیید نشده (اختیاری)
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-col gap-2 rounded-xl bg-[var(--background)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span dir="ltr" className="min-w-0 break-all text-[13px] font-semibold text-[var(--foreground)] sm:text-sm">{customer.email}</span>
          <span className="text-[11px] text-[var(--muted)]">برای تغییر ایمیل، تأیید مجدد لازم است.</span>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.035)]">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <UserRound size={19} />
          </span>
          <div>
            <h2 className="font-black">مشخصات تماس</h2>
            <p className="mt-1 text-[11px] text-[var(--muted)]">نام و شماره همراهی که برای ارتباط با شما استفاده می‌شود.</p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <ProfileForm firstName={firstName} lastName={lastName} contactPhone={customer.contactPhone ?? ""} />
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-soft)]/65 px-4 py-3 text-xs leading-6 text-[var(--muted)]">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--primary)]" />
        اطلاعات این بخش فقط برای حساب واردشده قابل مشاهده و ویرایش است.
      </div>
    </div>
  );
}
