"use client";

import { useActionState } from "react";
import { Check, MapPin, Star, Trash2 } from "lucide-react";

import { deleteCustomerAddress, setDefaultCustomerAddress } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";
import type { CustomerAddress } from "@/lib/db/store-schema";
import { AddressForm } from "./address-form";

function AddressActionForm({
  addressId,
  actionType,
}: {
  addressId: string;
  actionType: "default" | "delete";
}) {
  const serverAction = actionType === "default" ? setDefaultCustomerAddress : deleteCustomerAddress;
  const [state, action, pending] = useActionState(serverAction, initialAccountActionState);

  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="id" value={addressId} />
      <button
        type="submit"
        disabled={pending}
        className={
          actionType === "delete"
            ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
            : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--primary)] disabled:opacity-50"
        }
      >
        {actionType === "delete" ? <Trash2 size={14} /> : <Star size={14} />}
        {pending
          ? "در حال انجام..."
          : actionType === "delete"
            ? "حذف نشانی"
            : "انتخاب به‌عنوان پیش‌فرض"}
      </button>
      {state.message && (
        <span role={state.status === "success" ? "status" : "alert"} className={state.status === "success" ? "text-xs text-emerald-700 dark:text-emerald-300" : "text-xs text-red-600"}>
          {state.message}
        </span>
      )}
    </form>
  );
}

export function AddressManager({ addresses }: { addresses: CustomerAddress[] }) {
  return (
    <div className="grid gap-5">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <MapPin size={19} />
          </span>
          <div>
            <h2 className="font-bold">افزودن نشانی جدید</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">نشانی را برای ارسال سفارش‌ها ذخیره کنید.</p>
          </div>
        </div>
        <AddressForm />
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">نشانی‌های ذخیره‌شده</h2>
          <span className="text-xs text-[var(--muted)]">{addresses.length} نشانی</span>
        </div>

        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center">
            <MapPin className="mx-auto text-[var(--muted)]" size={28} />
            <p className="mt-3 font-semibold">هنوز نشانی‌ای ثبت نکرده‌اید.</p>
            <p className="mt-1 text-sm text-[var(--muted)]">اولین نشانی را از فرم بالا اضافه کنید.</p>
          </div>
        ) : (
          addresses.map((address) => (
            <article key={address.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold">{address.recipientName}</h3>
                    {address.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary-dark)]">
                        <Check size={12} /> نشانی پیش‌فرض
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                    {address.province}، {address.city}، {address.addressLine}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    گیرنده: {address.phoneNumber} · کد پستی: {address.postalCode}
                    {address.buildingNumber ? ` · پلاک ${address.buildingNumber}` : ""}
                    {address.unit ? ` · واحد ${address.unit}` : ""}
                  </p>
                  {address.deliveryNote && (
                    <p className="mt-2 text-xs leading-6 text-[var(--muted)]">توضیحات: {address.deliveryNote}</p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
                {!address.isDefault && (
                  <AddressActionForm addressId={address.id} actionType="default" />
                )}
                <AddressActionForm addressId={address.id} actionType="delete" />
                <details className="group">
                  <summary className="flex h-9 cursor-pointer list-none items-center rounded-lg border border-[var(--border)] px-3 text-xs font-bold transition hover:border-[var(--primary)] [&::-webkit-details-marker]:hidden">
                    ویرایش نشانی
                  </summary>
                  <div className="mt-4 w-full rounded-xl bg-[var(--surface-soft)]/45 p-4 sm:p-5">
                    <AddressForm address={address} compact />
                  </div>
                </details>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
