"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Chrome,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Sparkles,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type AuthMode = "login" | "register";
type LoginMethod = "email" | "phone";

function toEnglishDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function normalizeIranianMobile(value: string) {
  let digits = toEnglishDigits(value).replace(/\D/g, "");

  if (digits.startsWith("0098")) digits = digits.slice(4);
  else if (digits.startsWith("98")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);

  return `98${digits}`;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const isRegister = mode === "register";
  const [method, setMethod] = useState<LoginMethod>("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const normalizedPhone = normalizeIranianMobile(phone);
    if ((isRegister && phone.trim()) || (!isRegister && method === "phone")) {
      if (!/^989\d{9}$/.test(normalizedPhone)) {
        setErrorMessage("شماره موبایل معتبر ایران را وارد کنید.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isRegister) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          ...(phone.trim() ? { username: normalizedPhone } : {}),
          callbackURL: "/",
        });

        if (result.error) {
          setErrorMessage(result.error.message || "ثبت‌نام انجام نشد. دوباره تلاش کنید.");
          return;
        }
      } else if (method === "phone") {
        const result = await authClient.signIn.username({
          username: normalizedPhone,
          password,
          callbackURL: "/",
        });

        if (result.error) {
          setErrorMessage("شماره موبایل یا رمز عبور صحیح نیست.");
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email: email.trim().toLowerCase(),
          password,
          callbackURL: "/",
        });

        if (result.error) {
          setErrorMessage("ایمیل یا رمز عبور صحیح نیست.");
          return;
        }
      }

      window.location.assign("/");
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
        callbackURL: "/",
      });
      if (result.error) {
        setErrorMessage(result.error.message || "ورود با گوگل انجام نشد.");
        setLoading(false);
      }
    } catch {
      setErrorMessage("ورود با گوگل در حال حاضر در دسترس نیست.");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[var(--primary)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-pink-300/10 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-[440px]">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--primary)]"
        >
          <ArrowLeft size={16} />
          بازگشت به فروشگاه
        </Link>

        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_24px_80px_rgba(115,66,82,0.10)] sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <Sparkles size={26} strokeWidth={1.8} />
            </div>
            <p className="text-sm font-semibold tracking-[0.18em] text-[var(--primary)]">
              NUVERA
            </p>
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
              <button
                type="button"
                onClick={() => setMethod("email")}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${method === "email" ? "bg-[var(--surface)] text-[var(--primary-dark)] shadow-sm" : "text-[var(--muted)]"}`}
              >
                ورود با ایمیل
              </button>
              <button
                type="button"
                onClick={() => setMethod("phone")}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${method === "phone" ? "bg-[var(--surface)] text-[var(--primary-dark)] shadow-sm" : "text-[var(--muted)]"}`}
              >
                ورود با موبایل
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">نام و نام خانوادگی</span>
                <span className="relative block">
                  <UserRound className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="نام شما"
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                  />
                </span>
              </label>
            )}

            {(isRegister || method === "email") && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">آدرس ایمیل</span>
                <span className="relative block">
                  <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-left text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                  />
                </span>
              </label>
            )}

            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  شماره موبایل <span className="font-normal text-[var(--muted)]">(اختیاری)</span>
                </span>
                <span className="relative block">
                  <Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0912 345 6789"
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-left text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                  />
                </span>
                <span className="mt-1.5 block text-xs leading-5 text-[var(--muted)]">
                  با ثبت شماره، بعداً می‌توانید با شماره موبایل و همین رمز وارد شوید.
                </span>
              </label>
            )}

            {!isRegister && method === "phone" && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">شماره موبایل</span>
                <span className="relative block">
                  <Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0912 345 6789"
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent pr-11 pl-4 text-left text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium">رمز عبور</span>
              <span className="relative block">
                <LockKeyhole className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                <input
                  required
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="حداقل ۸ کاراکتر"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-transparent px-11 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--primary)]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {errorMessage && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "لطفاً صبر کنید..." : isRegister ? "ساخت حساب کاربری" : "ورود به حساب"}
              {!loading && <ArrowLeft size={17} />}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span className="text-xs text-[var(--muted)]">یا ادامه با</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-transparent text-sm font-semibold transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] disabled:opacity-60"
          >
            <Chrome size={18} />
            ورود با حساب گوگل
          </button>

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            {isRegister ? "قبلاً حساب ساخته‌اید؟" : "هنوز حساب کاربری ندارید؟"}{" "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-bold text-[var(--primary-dark)] transition hover:underline"
            >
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
