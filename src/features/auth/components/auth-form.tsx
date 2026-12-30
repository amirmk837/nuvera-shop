"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Sparkles,
  UserRound
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type AuthMode = "login" | "register";

export function AuthForm({
  mode,
  passwordReset = false
}: {
  mode: AuthMode;
  passwordReset?: boolean;
}) {
  const router = useRouter();
  const isRegister = mode === "register";
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      if (isRegister) {
        const normalizedEmail = email.trim().toLowerCase();
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: normalizedEmail,
          password,
          callbackURL: "/"
        });

        if (result.error) {
          setErrorMessage("ثبت‌نام انجام نشد. اطلاعات واردشده را بررسی کنید و دوباره تلاش کنید.");
          return;
        }

        setVerificationEmail(normalizedEmail);
        setSuccessMessage("حساب اولیه ایجاد شد. برای فعال‌سازی حساب، پیوند تأیید را از ایمیل خود باز کنید.");
        return;
      }

      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        callbackURL: "/"
      });

      if (result.error) {
        const code = String(result.error.code || "").toLowerCase();
        if (code.includes("email_not_verified")) {
          setVerificationEmail(email.trim().toLowerCase());
          setSuccessMessage("ایمیل شما هنوز تأیید نشده است. می‌توانید پیوند تأیید را دوباره ارسال کنید.");
          setErrorMessage("");
        } else {
          setErrorMessage("ایمیل یا رمز عبور صحیح نیست.");
        }
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("ارتباط با سرور برقرار نشد. چند لحظه بعد دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage("");
    setLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/"
      });

      if (result.error) {
        const code = String(result.error.code || "").toLowerCase();
        setErrorMessage(
          code.includes("account_not_linked")
            ? "این ایمیل قبلاً با روش دیگری ثبت شده است. ابتدا با همان روش وارد شوید و از بخش حساب کاربری، Google را به‌صورت امن متصل کنید."
            : "ورود با Google انجام نشد. تنظیمات OAuth را بررسی کنید و دوباره تلاش کنید."
        );
        setLoading(false);
      }
    } catch {
      setErrorMessage("ورود با Google در حال حاضر در دسترس نیست.");
      setLoading(false);
    }
  }

  async function resendVerificationEmail() {
    if (!verificationEmail) return;
    setLoading(true);
    setErrorMessage("");

    try {
      const result = await authClient.sendVerificationEmail({
        email: verificationEmail,
        callbackURL: "/"
      });

      if (result.error) {
        setErrorMessage("ارسال دوباره ایمیل تأیید انجام نشد.");
      } else {
        setSuccessMessage("پیوند تأیید دوباره ارسال شد. صندوق ورودی و پوشه هرزنامه را بررسی کنید.");
      }
    } catch {
      setErrorMessage("در حال حاضر امکان ارسال ایمیل تأیید وجود ندارد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[var(--primary)]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-pink-300/10 blur-3xl" />

      <section className="relative z-10 w-full max-w-[440px]">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--primary)]">
          <ArrowLeft size={16} />
          بازگشت به فروشگاه
        </Link>

        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_24px_80px_rgba(115,66,82,0.10)] sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <Sparkles size={26} strokeWidth={1.8} />
            </div>
            <p className="text-sm font-semibold tracking-[0.18em] text-[var(--primary)]">NUVERA</p>
            <h1 className="mt-2 text-2xl font-bold text-[var(--foreground)]">
              {isRegister ? "ساخت حساب کاربری" : "خوش برگشتید"}
            </h1>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              {isRegister
                ? "برای تجربه خریدی ساده و مطمئن حساب خود را بسازید."
                : "برای ادامه خرید وارد حساب نوورای خود شوید."}
            </p>
          </div>

          {!isRegister && (
            <div className="mb-5 grid grid-cols-2 rounded-xl bg-[var(--surface-soft)] p-1">
              <span className="rounded-lg bg-[var(--surface)] px-3 py-2.5 text-center text-sm font-medium text-[var(--primary-dark)] shadow-sm">
                ورود با ایمیل
              </span>
              <span aria-disabled="true" title="فعال‌سازی ورود موبایلی در مرحله نهایی انجام می‌شود" className="flex items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-center text-sm text-[var(--muted)]/60">
                <Phone size={14} />
                موبایل · مرحله آخر
              </span>
            </div>
          )}

          {passwordReset && !isRegister && (
            <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              رمز عبور با موفقیت تغییر کرد. اکنون با رمز جدید وارد شوید.
            </p>
          )}

          {successMessage && (
            <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-7 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              {successMessage}
              {verificationEmail && (
                <button type="button" disabled={loading} onClick={() => void resendVerificationEmail()} className="mt-2 block font-bold underline disabled:opacity-50">
                  ارسال دوباره پیوند تأیید
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">نام و نام خانوادگی</span>
                <span className="relative block">
                  <UserRound className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="نام شما" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium">آدرس ایمیل</span>
              <span className="relative block">
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input required type="email" autoComplete="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-left text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">رمز عبور</span>
              <span className="relative block">
                <LockKeyhole className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input required minLength={8} maxLength={128} type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="حداقل ۸ کاراکتر" className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent px-11 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--primary)]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{errorMessage}</p>}

            <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "لطفاً صبر کنید..." : isRegister ? "ساخت حساب کاربری" : "ورود به حساب"}
              {!loading && <ArrowLeft size={17} />}
            </button>
          </form>

          {!isRegister && (
            <div className="mt-3 text-left">
              <Link href="/forgot-password" className="text-xs font-semibold text-[var(--primary-dark)] hover:underline">
                رمز عبور را فراموش کرده‌اید؟
              </Link>
            </div>
          )}

          {googleEnabled && (
            <>
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-[var(--border)]" />
                <span className="text-xs text-[var(--muted)]">یا ادامه با</span>
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>
              <button type="button" onClick={() => void handleGoogleSignIn()} disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-transparent text-sm font-semibold transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] disabled:opacity-60">
                <Globe size={18} />
                ورود با حساب Google
              </button>
            </>
          )}

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            {isRegister ? "قبلاً حساب ساخته‌اید؟" : "هنوز حساب کاربری ندارید؟"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-bold text-[var(--primary-dark)] transition hover:underline">
              {isRegister ? "وارد شوید" : "ثبت‌نام کنید"}
            </Link>
          </p>
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-[var(--muted)]">
          <LockKeyhole size={13} />
          اطلاعات حساب شما به‌صورت امن نگهداری می‌شود.
        </p>
      </section>
    </main>
  );
}
