import { Suspense } from "react";
import { and, eq } from "drizzle-orm";

import { requireCustomer } from "@/features/account/access";
import { AddressManager } from "@/features/account/components/address-manager";
import { customerAddress } from "@/lib/db/store-schema";
import { db } from "@/lib/db";

export const metadata = { title: "نشانی ارسال" };

export default function AddressesPage() {
  return (
    <Suspense fallback={<div className="h-[560px] animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <AddressesContent />
    </Suspense>
  );
}

async function AddressesContent() {
  const customer = await requireCustomer();
  const [address] = await db
    .select()
    .from(customerAddress)
    .where(and(eq(customerAddress.userId, customer.id), eq(customerAddress.isActive, true)))
    .limit(1);

  return (
    <div className="grid min-w-0 gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">DELIVERY ADDRESS</p>
        <h1 className="mt-1 text-[clamp(1.45rem,3vw,2rem)] font-black leading-[1.5] tracking-tight">نشانی ارسال</h1>
        <p className="mt-2 max-w-[58ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm sm:leading-8">
          یک نشانی پیش‌فرض برای تحویل سفارش‌های خود ثبت کنید. هر زمان لازم باشد می‌توانید آن را ویرایش یا جایگزین کنید.
        </p>
      </div>
      <AddressManager address={address ?? null} />
    </div>
  );
}
