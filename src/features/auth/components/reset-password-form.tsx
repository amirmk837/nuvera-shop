"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, Sparkles } from "lucide-react";

import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ token }: { token: string | null }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
        token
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
          <h1 className="mt-2 text-2xl font-bold">انتخاب رمز عبور جدید</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">رمز عبور جدید</span>
            <span className="relative block">
              <LockKeyhole className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="حداقل ۸ کاراکتر" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent px-11 text-sm outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">تکرار رمز عبور جدید</span>
            <span className="relative block">
              <LockKeyhole className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
              <input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="رمز عبور را تکرار کنید" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent px-11 text-sm outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
            </span>
          </label>
          {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{errorMessage}</p>}
          <button type="submit" disabled={loading || !token} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:opacity-60">
            {loading ? "در حال ذخیره..." : "ثبت رمز عبور جدید"}
            {!loading && <ArrowLeft size={17} />}
          </button>
        </form>
      </section>
    </main>
  );
}
