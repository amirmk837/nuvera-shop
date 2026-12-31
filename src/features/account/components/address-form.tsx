"use client";

import { useActionState } from "react";
import { CheckCircle2, LoaderCircle, MapPin, Save } from "lucide-react";

import { saveCustomerAddress } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";
import type { CustomerAddress } from "@/lib/db/store-schema";

type Props = {
  address?: CustomerAddress;
  compact?: boolean;
};

const inputClass =
  "h-11 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/65 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10";

function Field({
  label,
  name,
  defaultValue,
  required,
  placeholder,
  type = "text",
  dir,
  maxLength,
  error,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  required?: boolean;
  placeholder?: string;
  type?: string;
  dir?: "ltr" | "rtl";
  maxLength?: number;
  error?: string;
}) {
  const errorId = error ? `address-${name}-error` : undefined;

  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-xs font-bold text-[var(--foreground)]">
        {label}
        {required && <span className="mr-1 text-[var(--primary)]">*</span>}
      </span>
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
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
      />
      {error && <span id={errorId} className="text-[11px] font-medium text-red-600">{error}</span>}
    </label>
  );
}

export function AddressForm({ address, compact = false }: Props) {
  const [state, action, pending] = useActionState(
    saveCustomerAddress,
    initialAccountActionState,
  );

  return (
    <form action={action} className="grid min-w-0 gap-4 sm:gap-5">
      {address && <input type="hidden" name="id" value={address.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="نام گیرنده" name="recipientName" defaultValue={address?.recipientName} required placeholder="نام تحویل‌گیرنده" error={state.fieldErrors?.recipientName?.[0]} />
        <Field label="شماره همراه گیرنده" name="phoneNumber" defaultValue={address?.phoneNumber} required placeholder="09123456789" dir="ltr" error={state.fieldErrors?.phoneNumber?.[0]} />
        <Field label="استان" name="province" defaultValue={address?.province} required placeholder="مثلاً تهران" error={state.fieldErrors?.province?.[0]} />
        <Field label="شهر" name="city" defaultValue={address?.city} required placeholder="مثلاً تهران" error={state.fieldErrors?.city?.[0]} />
        <Field label="کد پستی" name="postalCode" defaultValue={address?.postalCode} required placeholder="۱۰ رقم" dir="ltr" maxLength={10} error={state.fieldErrors?.postalCode?.[0]} />
        <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3">
          <Field label="پلاک" name="buildingNumber" defaultValue={address?.buildingNumber} placeholder="اختیاری" error={state.fieldErrors?.buildingNumber?.[0]} />
          <Field label="واحد" name="unit" defaultValue={address?.unit} placeholder="اختیاری" error={state.fieldErrors?.unit?.[0]} />
        </div>
      </div>

      <Field label="نشانی کامل" name="addressLine" defaultValue={address?.addressLine} required placeholder="خیابان، کوچه، خیابان فرعی..." maxLength={500} error={state.fieldErrors?.addressLine?.[0]} />

      <label className="grid min-w-0 gap-2">
        <span className="text-xs font-bold text-[var(--foreground)]">توضیحات تحویل <span className="font-normal text-[var(--muted)]">(اختیاری)</span></span>
        <textarea
          name="deliveryNote"
          defaultValue={address?.deliveryNote ?? ""}
          maxLength={400}
          rows={compact ? 2 : 3}
          placeholder="مثلاً زنگ واحد سمت راست است."
          className="min-h-20 min-w-0 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-3.5 py-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/65 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10"
        />
        {state.fieldErrors?.deliveryNote?.[0] && (
          <span className="text-[11px] font-medium text-red-600">{state.fieldErrors.deliveryNote[0]}</span>
        )}
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-3.5 py-3 transition hover:border-[var(--primary)]/40">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={address?.isDefault ?? false}
          className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
        />
        <span className="min-w-0">
          <span className="block text-xs font-bold leading-6 text-[var(--foreground)]">نشانی پیش‌فرض من باشد</span>
          <span className="mt-1 block max-w-[48ch] text-[11px] leading-6 text-pretty text-[var(--muted)]">در خریدهای بعدی این نشانی به‌صورت پیش‌فرض انتخاب می‌شود.</span>
        </span>
      </label>

      {state.message && (
        <p
          role={state.status === "success" ? "status" : "alert"}
          className={
            state.status === "success"
              ? "flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
              : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          }
        >
          {state.status === "success" && <CheckCircle2 size={17} className="mt-0.5 shrink-0" />}
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <div className="flex min-w-0 items-start gap-2 text-[11px] leading-6 text-[var(--muted)]">
          <MapPin size={14} className="text-[var(--primary)]" />
          اطلاعات نشانی فقط برای حساب شما ذخیره می‌شود.
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[13px] font-bold sm:px-5 sm:text-sm text-white shadow-sm shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
          {pending ? "در حال ذخیره..." : address ? "ذخیره تغییرات" : "ثبت نشانی"}
        </button>
      </div>
    </form>
  );
}
