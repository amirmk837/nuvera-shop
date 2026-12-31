"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const inputClass =
  "h-12 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-11 text-[13px] text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10 sm:text-sm";

export function ResetPasswordForm({ token }: { token: string | null }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!token) {
      setErrorMessage("پیوند بازیابی معتبر نیست یا منقضی شده است.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("تکرار رمز عبور با رمز جدید یکسان نیست.");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (result.error) {
        setErrorMessage("تغییر رمز عبور انجام نشد. ممکن است پیوند منقضی شده باشد.");
        return;
      }

      router.replace("/login?password-reset=success");
    } catch {
      setErrorMessage("در حال حاضر امکان تغییر رمز عبور وجود ندارد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page relative flex min-h-dvh items-center justify-center overflow-hidden bg-[var(--background)] px-3 py-8 sm:px-5">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-[var(--primary)]/8 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-28 size-96 rounded-full bg-[var(--primary)]/8 blur-3xl" />

      <section className="auth-recovery-card relative isolate w-full max-w-[480px] min-w-0 overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_28px_90px_rgba(115,66,82,0.12)] sm:rounded-[28px] sm:p-9">
        <div className="mb-6 flex min-w-0 items-center justify-between gap-2 sm:mb-7 sm:gap-3">
          <Link href="/login" className="inline-flex min-h-10 min-w-0 items-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-bold sm:gap-2 sm:px-3 sm:text-xs text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
            <ArrowLeft size={15} />
            بازگشت به ورود
          </Link>
          <span className="flex shrink-0 items-center gap-2 text-sm font-black tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface-soft)] text-lg text-[var(--primary)]">ن</span>
            nuvera
          </span>
        </div>

        <div className="mb-7">
          <span className="grid size-12 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <LockKeyhole size={23} />
          </span>
          <p className="mt-5 text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">SECURE YOUR ACCOUNT</p>
          <h1 className="mt-2 text-[clamp(1.45rem,4vw,1.9rem)] font-black leading-[1.5] tracking-tight text-pretty">انتخاب رمز عبور جدید</h1>
          <p className="mt-2 max-w-[48ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm">
            رمز تازه‌ای انتخاب کنید که حداقل ۸ نویسه داشته باشد و در حساب دیگری از آن استفاده نکرده باشید.
          </p>
        </div>

        {!token && (
          <div role="alert" className="mb-4 flex min-w-0 gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-6 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            پیوند بازیابی معتبر نیست یا منقضی شده است. درخواست پیوند تازه بدهید.
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4">
          <label className="grid gap-2">
            <span className="text-[13px] font-bold sm:text-sm">رمز عبور جدید</span>
            <span className="relative block">
              <LockKeyhole aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input
                required
                minLength={8}
                maxLength={128}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="حداقل ۸ کاراکتر"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)]"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-bold">تکرار رمز عبور جدید</span>
            <span className="relative block">
              <LockKeyhole aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input
                required
                minLength={8}
                maxLength={128}
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="رمز عبور را دوباره وارد کنید"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((value) => !value)}
                aria-label={showConfirmPassword ? "پنهان کردن تکرار رمز عبور" : "نمایش تکرار رمز عبور"}
                className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)]"
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          {errorMessage && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !token}
            className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-[13px] font-bold sm:text-sm text-white shadow-md shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <LoaderCircle size={18} className="animate-spin" /> : <CheckCircle2 size={17} />}
            {loading ? "در حال ذخیره..." : "ثبت رمز عبور جدید"}
          </button>
        </form>

        <div className="mt-7 flex items-center justify-center gap-2 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--muted)]">
          <Sparkles size={13} className="text-[var(--primary)]" />
          امنیت حساب شما برای نوورا اهمیت دارد.
        </div>
      </section>
    </main>
  );
}
