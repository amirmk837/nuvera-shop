"use client";

import { useActionState } from "react";
import { CheckCircle2, LoaderCircle, Save } from "lucide-react";

import { updateCustomerProfile } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";

type Props = {
  firstName: string;
  lastName: string;
  contactPhone: string;
};

const inputClass =
  "h-12 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-3 text-[13px] text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10 sm:px-4 sm:text-sm";

export function ProfileForm({ firstName, lastName, contactPhone }: Props) {
  const [state, action, pending] = useActionState(
    updateCustomerProfile,
    initialAccountActionState,
  );

  return (
    <form action={action} className="grid min-w-0 gap-4 sm:gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2.5">
          <span className="text-[13px] font-bold sm:text-sm">نام</span>
          <input
            name="firstName"
            required
            minLength={2}
            maxLength={80}
            autoComplete="given-name"
            defaultValue={firstName}
            aria-invalid={Boolean(state.fieldErrors?.firstName?.[0])}
            className={inputClass}
            placeholder="نام"
          />
          {state.fieldErrors?.firstName?.[0] && (
            <span className="text-xs font-medium text-red-600">{state.fieldErrors.firstName[0]}</span>
          )}
        </label>

        <label className="grid gap-2.5">
          <span className="text-[13px] font-bold sm:text-sm">نام خانوادگی</span>
          <input
            name="lastName"
            required
            minLength={2}
            maxLength={80}
            autoComplete="family-name"
            defaultValue={lastName}
            aria-invalid={Boolean(state.fieldErrors?.lastName?.[0])}
            className={inputClass}
            placeholder="نام خانوادگی"
          />
          {state.fieldErrors?.lastName?.[0] && (
            <span className="text-xs font-medium text-red-600">{state.fieldErrors.lastName[0]}</span>
          )}
        </label>
      </div>

      <label className="grid gap-2.5">
        <span className="text-sm font-bold">شماره موبایل</span>
        <input
          name="contactPhone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          required
          autoComplete="tel"
          defaultValue={contactPhone}
          aria-invalid={Boolean(state.fieldErrors?.contactPhone?.[0])}
          className={inputClass + " text-left"}
          placeholder="09123456789"
        />
        <span className="text-xs leading-6 text-[var(--muted)]">
          این شماره برای هماهنگی ارسال و پیگیری سفارش استفاده می‌شود. تأیید پیامکی آن تا فعال‌شدن سرویس پیامک لازم نیست.
        </span>
        {state.fieldErrors?.contactPhone?.[0] && (
          <span className="text-xs font-medium text-red-600">{state.fieldErrors.contactPhone[0]}</span>
        )}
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
        <p className="max-w-[32ch] text-[11px] leading-6 text-pretty text-[var(--muted)]">تغییرات پس از ذخیره در حساب شما ثبت می‌شوند.</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[13px] font-bold sm:px-5 sm:text-sm text-white shadow-sm shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          {pending ? "در حال ذخیره..." : "ذخیره اطلاعات"}
        </button>
      </div>
    </form>
  );
}
