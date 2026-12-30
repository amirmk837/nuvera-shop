import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";

import { requireCustomer } from "@/features/account/access";
import { AddressManager } from "@/features/account/components/address-manager";
import { customerAddress } from "@/lib/db/store-schema";
import { db } from "@/lib/db";

export const metadata = { title: "نشانی‌های من" };

export default function AddressesPage() {
  return (
    <Suspense fallback={<div className="h-[560px] animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <AddressesContent />
    </Suspense>
  );
}

async function AddressesContent() {
  const customer = await requireCustomer();
  const addresses = await db
    .select()
    .from(customerAddress)
    .where(eq(customerAddress.userId, customer.id))
    .orderBy(desc(customerAddress.isDefault), desc(customerAddress.createdAt));

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-xs font-bold tracking-wide text-[var(--primary)]">ADDRESS BOOK</p>
        <h1 className="mt-1 text-2xl font-black">نشانی‌های من</h1>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          چند نشانی ثبت کنید و هنگام خرید، نشانی موردنظر را برای تحویل انتخاب کنید.
        </p>
      </div>
      <AddressManager addresses={addresses} />
    </div>
  );
}
