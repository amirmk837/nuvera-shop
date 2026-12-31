"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LoaderCircle, LockKeyhole, Mail, Sparkles } from "lucide-react";

import { authClient } from "@/lib/auth-client";

const inputClass =
  "h-12 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 pr-11 pl-4 text-left text-[13px] text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10 sm:text-sm";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo: window.location.origin + "/reset-password",
      });

      if (result.error) {
        setErrorMessage("ارسال ایمیل بازیابی انجام نشد. تنظیمات ایمیل را بررسی کنید و دوباره تلاش کنید.");
        return;
      }

      setSent(true);
    } catch {
      setErrorMessage("در حال حاضر امکان ارسال ایمیل بازیابی وجود ندارد.");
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
          <p className="mt-5 text-[10px] font-black tracking-[0.18em] text-[var(--primary)]">ACCOUNT RECOVERY</p>
          <h1 className="mt-2 text-[clamp(1.45rem,4vw,1.9rem)] font-black leading-[1.5] tracking-tight text-pretty">بازیابی رمز عبور</h1>
          <p className="mt-2 max-w-[48ch] text-[13px] leading-7 text-pretty text-[var(--muted)] sm:text-sm">
            ایمیل حساب خود را وارد کنید. اگر حسابی با این ایمیل وجود داشته باشد، پیوند بازیابی برای شما ارسال می‌شود.
          </p>
        </div>

        {sent ? (
          <div role="status" className="flex min-w-0 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] leading-7 sm:p-4 sm:text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 size={20} className="mt-1 shrink-0" />
            <span className="min-w-0 text-pretty">در صورت وجود حساب با این ایمیل، پیوند بازیابی ارسال شده است. صندوق ورودی و پوشهٔ هرزنامه را بررسی کنید.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm font-bold">آدرس ایمیل</span>
              <span className="relative block">
                <Mail aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  className={inputClass}
                />
              </span>
            </label>

            {errorMessage && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white shadow-md shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? <LoaderCircle size={18} className="animate-spin" /> : <Mail size={17} />}
              {loading ? "در حال ارسال..." : "ارسال پیوند بازیابی"}
            </button>
          </form>
        )}

        <div className="mt-7 flex items-center justify-center gap-2 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--muted)]">
          <Sparkles size={13} className="text-[var(--primary)]" />
          بازیابی امن حساب نوورا
        </div>
      </section>
    </main>
  );
}
