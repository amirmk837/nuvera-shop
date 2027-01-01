"use client";

import { useActionState } from "react";
import { MapPin, Trash2, LoaderCircle } from "lucide-react";

import { deleteCustomerAddress } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";
import type { CustomerAddress } from "@/lib/db/store-schema";
import { AddressForm } from "./address-form";

function DeleteAddressForm({ addressId }: { addressId: string }) {
  const [state, action, pending] = useActionState(
    deleteCustomerAddress,
    initialAccountActionState,
  );

  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="id" value={addressId} />
      {state.message && (
        <p
          role={state.status === "success" ? "status" : "alert"}
          className={state.status === "success" ? "text-xs text-emerald-700 dark:text-emerald-300" : "text-xs text-red-600"}
        >
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
      >
        {pending ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
        حذف نشانی ذخیره‌شده
      </button>
    </form>
  );
}

export function AddressManager({ address }: { address: CustomerAddress | null }) {
  return (
    <div className="grid min-w-0 gap-5">
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_8px_28px_rgba(90,48,64,0.035)]">
        <div className="flex min-w-0 items-center gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <MapPin size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="font-black">{address ? "نشانی پیش‌فرض شما" : "ثبت نشانی پیش‌فرض"}</h2>
            <p className="mt-1 text-[11px] leading-5 text-pretty text-[var(--muted)]">
              برای هر حساب فقط یک نشانی فعال نگهداری می‌شود؛ می‌توانید آن را ویرایش یا جایگزین کنید.
            </p>
          </div>
        </div>
        <div className="grid gap-5 p-4 sm:p-6">
          <AddressForm address={address ?? undefined} />
          {address && (
            <>
              <div className="border-t border-[var(--border)]" />
              <DeleteAddressForm addressId={address.id} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
