"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Sparkles } from "lucide-react";

import { authClient } from "@/lib/auth-client";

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
        redirectTo: window.location.origin + "/reset-password"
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
    <main className="flex min-h-dvh items-center justify-center bg-[var(--background)] px-4 py-10">
      <section className="w-full max-w-[440px] rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_24px_80px_rgba(115,66,82,0.10)] sm:p-8">
        <Link href="/login" className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--primary)]">
          <ArrowLeft size={16} />
          بازگشت به ورود
        </Link>
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <Sparkles size={26} />
          </div>
          <p className="text-sm font-bold tracking-[0.18em] text-[var(--primary)]">NUVERA</p>
          <h1 className="mt-2 text-2xl font-bold">بازیابی رمز عبور</h1>
          <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
            ایمیل حساب خود را وارد کنید تا پیوند بازیابی برایتان ارسال شود.
          </p>
        </div>

        {sent ? (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-7 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            در صورت وجود حساب با این ایمیل، پیوند بازیابی ارسال شده است. صندوق ورودی و پوشه هرزنامه را بررسی کنید.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">آدرس ایمیل</span>
              <span className="relative block">
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input required type="email" autoComplete="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-left text-sm outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
              </span>
            </label>
            {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{errorMessage}</p>}
            <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:opacity-60">
              {loading ? "در حال ارسال..." : "ارسال پیوند بازیابی"}
              {!loading && <ArrowLeft size={17} />}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
