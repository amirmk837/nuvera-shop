"use client";

import { useActionState } from "react";
import { CheckCircle2, LoaderCircle, Save } from "lucide-react";

import { saveCustomerAddress } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";
import type { CustomerAddress } from "@/lib/db/store-schema";

type Props = {
  address?: CustomerAddress;
  compact?: boolean;
};

const inputClass =
  "h-11 min-w-0 w-full rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10";

function Field({
  label,
  name,
  defaultValue,
  required,
  placeholder,
  type = "text",
  dir,
  maxLength,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  required?: boolean;
  placeholder?: string;
  type?: string;
  dir?: "ltr" | "rtl";
  maxLength?: number;
}) {
  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-xs font-semibold text-[var(--foreground)]">{label}{required ? " *" : ""}</span>
      <input
        className={inputClass + (dir === "ltr" ? " text-left" : "")}
        name={name}
        defaultValue={defaultValue ?? ""}
        required={required}
        placeholder={placeholder}
        type={type}
        dir={dir}
        maxLength={maxLength}
        autoComplete="off"
      />
    </label>
  );
}

export function AddressForm({ address, compact = false }: Props) {
  const [state, action, pending] = useActionState(
    saveCustomerAddress,
    initialAccountActionState,
  );

  return (
    <form action={action} className="grid gap-4">
      {address && <input type="hidden" name="id" value={address.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="نام گیرنده" name="recipientName" defaultValue={address?.recipientName} required placeholder="نام تحویل‌گیرنده" />
        <Field label="شماره همراه گیرنده" name="phoneNumber" defaultValue={address?.phoneNumber} required placeholder="09123456789" dir="ltr" />
        <Field label="استان" name="province" defaultValue={address?.province} required placeholder="مثلاً تهران" />
        <Field label="شهر" name="city" defaultValue={address?.city} required placeholder="مثلاً تهران" />
        <Field label="کد پستی" name="postalCode" defaultValue={address?.postalCode} required placeholder="۱۰ رقم" dir="ltr" maxLength={10} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="پلاک" name="buildingNumber" defaultValue={address?.buildingNumber} placeholder="اختیاری" />
          <Field label="واحد" name="unit" defaultValue={address?.unit} placeholder="اختیاری" />
        </div>
      </div>

      <Field label="نشانی کامل" name="addressLine" defaultValue={address?.addressLine} required placeholder="خیابان، کوچه، خیابان فرعی، پلاک..." maxLength={500} />

      <label className="grid gap-2">
        <span className="text-xs font-semibold">توضیحات تحویل (اختیاری)</span>
        <textarea
          name="deliveryNote"
          defaultValue={address?.deliveryNote ?? ""}
          maxLength={400}
          rows={compact ? 2 : 3}
          placeholder="مثلاً زنگ واحد سمت راست است."
          className="w-full resize-y rounded-xl border border-[var(--border)] bg-transparent px-3 py-3 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
        />
      </label>

      <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={address?.isDefault ?? false}
          className="size-4 accent-[var(--primary)]"
        />
        این نشانی، نشانی پیش‌فرض من باشد
      </label>

      {state.message && (
        <p
          role={state.status === "success" ? "status" : "alert"}
          className={
            state.status === "success"
              ? "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
              : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          }
        >
          {state.status === "success" && <CheckCircle2 className="ml-1 inline" size={16} />}
          {state.message}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
          {pending ? "در حال ذخیره..." : address ? "ذخیره تغییرات" : "ثبت نشانی"}
        </button>
      </div>
    </form>
  );
}
