import { Suspense } from "react";
import { AccountSecurity } from "@/features/auth/components/account-security";
import { requireCustomer } from "@/features/account/access";

export const metadata = { title: "امنیت حساب" };

export default function SecurityPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <SecurityContent />
    </Suspense>
  );
}

async function SecurityContent() {
  await requireCustomer();

  return (
    <div className="grid min-w-0 gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">ACCOUNT SECURITY</p>
        <h1 className="mt-1 text-[clamp(1.45rem,3vw,2rem)] font-black leading-[1.5] tracking-tight">امنیت حساب</h1>
        <p className="mt-2 max-w-[58ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm sm:leading-8">
          رمز عبور و دستگاه‌هایی را که به حساب شما دسترسی دارند مدیریت کنید.
        </p>
      </div>
      <AccountSecurity />
    </div>
  );
}
