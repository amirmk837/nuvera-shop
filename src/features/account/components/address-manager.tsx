"use client";

import { useActionState } from "react";
import { Check, CheckCircle2, MapPin, Pencil, Star, Trash2 } from "lucide-react";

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
    <form action={action} className="grid gap-1.5">
      <input type="hidden" name="id" value={addressId} />
      <button
        type="submit"
        disabled={pending}
        className={
          actionType === "delete"
            ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-[var(--surface)] px-3 text-xs font-bold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
            : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] disabled:opacity-50"
        }
      >
        {actionType === "delete" ? <Trash2 size={14} /> : <Star size={14} />}
        {pending
          ? "در حال انجام..."
          : actionType === "delete"
            ? "حذف نشانی"
            : "پیش‌فرض کردن"}
      </button>
      {state.message && (
        <span role={state.status === "success" ? "status" : "alert"} className={state.status === "success" ? "text-[10px] text-emerald-700 dark:text-emerald-300" : "text-[10px] text-red-600"}>
          {state.message}
        </span>
      )}
    </form>
  );
}

export function AddressManager({ addresses }: { addresses: CustomerAddress[] }) {
  return (
    <div className="grid gap-5">
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.035)]">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <MapPin size={19} />
          </span>
          <div>
            <h2 className="font-black">افزودن نشانی جدید</h2>
            <p className="mt-1 text-[11px] text-[var(--muted)]">نشانی محل تحویل سفارش را ذخیره کنید.</p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <AddressForm />
        </div>
      </section>

      <section className="grid gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h2 className="font-black">نشانی‌های ذخیره‌شده</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">می‌توانید چند نشانی داشته باشید و یکی را پیش‌فرض کنید.</p>
          </div>
          <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--primary-dark)]">
            {addresses.length} نشانی
          </span>
        </div>

        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <MapPin size={25} />
            </span>
            <p className="mt-4 font-bold">هنوز نشانی‌ای ثبت نکرده‌اید</p>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">از فرم بالا اولین نشانی خود را اضافه کنید.</p>
          </div>
        ) : (
          addresses.map((address, index) => (
            <article
              key={address.id}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_6px_24px_rgba(90,48,64,0.03)] transition hover:border-[var(--primary)]/35"
            >
              <div className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
                    <MapPin size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black">{address.recipientName}</h3>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary-dark)]">
                          <Check size={12} /> نشانی پیش‌فرض
                        </span>
                      )}
                      <span className="text-[10px] text-[var(--muted)]">نشانی {index + 1}</span>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-[var(--foreground)]">
                      {address.province}، {address.city}، {address.addressLine}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] leading-6 text-[var(--muted)]">
                      <span>گیرنده: {address.phoneNumber}</span>
                      <span>کد پستی: {address.postalCode}</span>
                      {address.buildingNumber && <span>پلاک: {address.buildingNumber}</span>}
                      {address.unit && <span>واحد: {address.unit}</span>}
                    </div>
                    {address.deliveryNote && (
                      <p className="mt-2 rounded-lg bg-[var(--background)] px-3 py-2 text-xs leading-6 text-[var(--muted)]">
                        توضیحات تحویل: {address.deliveryNote}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] bg-[var(--background)]/65 px-4 py-3 sm:px-5">
                {!address.isDefault && (
                  <AddressActionForm addressId={address.id} actionType="default" />
                )}
                <AddressActionForm addressId={address.id} actionType="delete" />
                <details className="group min-w-0">
                  <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold transition hover:border-[var(--primary)] hover:text-[var(--primary-dark)] [&::-webkit-details-marker]:hidden">
                    <Pencil size={13} />
                    ویرایش
                  </summary>
                  <div className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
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
