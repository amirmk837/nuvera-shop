import { Suspense } from "react";
import { CheckCircle2, Mail, UserRound } from "lucide-react";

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
  return <div className="h-96 animate-pulse rounded-2xl bg-[var(--surface)]" />;
}

async function ProfileContent() {
  const customer = await requireCustomer();

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">PROFILE</p>
        <h1 className="mt-1 text-2xl font-black">اطلاعات شخصی</h1>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          اطلاعات تماس خود را به‌روز نگه دارید تا فرایند خرید و تحویل سفارش ساده‌تر شود.
        </p>
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <Mail size={19} />
          </span>
          <div>
            <h2 className="font-bold">ایمیل حساب</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">ایمیل با آن وارد حساب می‌شوید.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-4 py-3">
          <span dir="ltr" className="text-sm font-semibold">{customer.email}</span>
          {customer.emailVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 size={14} /> تأییدشده
            </span>
          ) : (
            <span className="text-xs font-semibold text-amber-700">تأییدنشده</span>
          )}
        </div>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
          برای تغییر ایمیل ورود، بعداً فرایند امن تغییر ایمیل را جداگانه اضافه می‌کنیم.
        </p>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <UserRound size={19} />
          </span>
          <div>
            <h2 className="font-bold">مشخصات تماس</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">این اطلاعات برای ارتباط و تحویل سفارش استفاده می‌شود.</p>
          </div>
        </div>
        <ProfileForm name={customer.name} phoneNumber={customer.phoneNumber ?? null} />
      </section>
    </div>
  );
}
