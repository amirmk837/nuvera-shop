"use client";

import { useActionState } from "react";
import { CheckCircle2, LoaderCircle, Save } from "lucide-react";

import { updateCustomerProfile } from "@/features/account/actions";
import { initialAccountActionState } from "@/features/account/action-state";

type Props = {
  name: string;
  phoneNumber: string | null;
};

const inputClass =
  "h-12 w-full rounded-xl border border-[var(--border)] bg-transparent px-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10";

export function ProfileForm({ name, phoneNumber }: Props) {
  const [state, action, pending] = useActionState(
    updateCustomerProfile,
    initialAccountActionState,
  );

  return (
    <form action={action} className="grid gap-5">
      <label className="grid gap-2">
        <span className="text-sm font-semibold">نام و نام خانوادگی</span>
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          defaultValue={name}
          className={inputClass}
          placeholder="نام شما"
        />
        {state.fieldErrors?.name?.[0] && (
          <span className="text-xs text-red-600">{state.fieldErrors.name[0]}</span>
        )}
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-semibold">شماره همراه</span>
        <input
          name="phoneNumber"
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete="tel"
          defaultValue={phoneNumber ?? ""}
          className={inputClass + " text-left"}
          placeholder="09123456789"
        />
        <span className="text-xs leading-6 text-[var(--muted)]">
          این شماره فعلاً برای اطلاعات تماس و ارسال استفاده می‌شود و هنوز تأیید پیامکی نشده است.
        </span>
        {state.fieldErrors?.phoneNumber?.[0] && (
          <span className="text-xs text-red-600">{state.fieldErrors.phoneNumber[0]}</span>
        )}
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
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--primary-dark)] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
          {pending ? "در حال ذخیره..." : "ذخیره اطلاعات"}
        </button>
      </div>
    </form>
  );
}
