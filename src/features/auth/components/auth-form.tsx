"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  LockKeyhole,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { authClient } from "@/lib/auth-client";

type AuthMode = "login" | "register";

const inputClass =
  "h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10 disabled:cursor-not-allowed disabled:opacity-60";

function AuthBrandPanel({ isRegister }: { isRegister: boolean }) {
  return (
    <aside className="auth-brand-panel relative hidden min-h-full min-w-0 flex-col justify-between overflow-hidden p-8 lg:flex xl:p-10 2xl:p-12">
      <div aria-hidden="true" className="auth-brand-glow auth-brand-glow--top pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[var(--primary)]/10 blur-3xl" />
      <div aria-hidden="true" className="auth-brand-glow auth-brand-glow--bottom pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-[var(--primary)]/10 blur-3xl" />
      <div className="relative z-10 flex items-center gap-3">
        <span className="auth-brand-mark grid size-12 place-items-center rounded-2xl text-2xl font-black text-white">ن</span>
        <div>
          <p className="text-xl font-black tracking-tight text-[var(--foreground)]">nuvera</p>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[var(--primary-dark)]">BEAUTY, WITH CARE</p>
        </div>
      </div>
      <div className="auth-brand-copy relative z-10 my-12">
        <span className="auth-brand-kicker inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold">
          <Sparkles size={14} />
          مراقبت آگاهانه، انتخاب مطمئن
        </span>
        <h2 className="mt-6 max-w-[13ch] text-[clamp(1.8rem,3vw,2.55rem)] font-black leading-[1.5] tracking-tight text-pretty text-[var(--foreground)]">
          زیبایی، از مراقبت آگاهانه آغاز می‌شود.
        </h2>
        <p className="mt-4 max-w-[36ch] text-[clamp(.875rem,1vw,.98rem)] leading-8 text-pretty text-[var(--muted)]">
          برای انتخاب بهتر محصولات مراقبت پوست و مو، خریدها و نشانی‌های خود را در فضایی ساده و امن مدیریت کنید.
        </p>
      </div>
      <div className="relative z-10 grid min-w-0 grid-cols-2 gap-3">
        <div className="auth-brand-feature min-w-0 rounded-2xl p-4">
          <ShieldCheck size={19} className="text-[var(--primary)]" />
          <p className="mt-3 text-sm font-bold leading-6 text-[var(--foreground)]">حساب امن</p>
          <p className="mt-1 text-xs leading-6 text-pretty text-[var(--muted)]">حفاظت از اطلاعات و دسترسی شما</p>
        </div>
        <div className="auth-brand-feature min-w-0 rounded-2xl p-4">
          <UserRound size={19} className="text-[var(--primary)]" />
          <p className="mt-3 text-sm font-bold text-[var(--foreground)]">
            {isRegister ? "شروعی ساده" : "همراه همیشگی"}
          </p>
          <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
            {isRegister ? "ساخت حساب در چند قدم کوتاه" : "دسترسی به خریدها و سفارش‌ها"}
          </p>
        </div>
      </div>
    </aside>
  );
}

export function AuthForm({
  mode,
  passwordReset = false,
}: {
  mode: AuthMode;
  passwordReset?: boolean;
}) {
  const router = useRouter();
  const [activeMode, setActiveMode] = useState<AuthMode>(mode);
  const [sheetState, setSheetState] = useState<"idle" | "leaving" | "arriving">("idle");
  const isRegister = activeMode === "register";

  function applyMode(nextMode: AuthMode) {
    window.history.replaceState(null, "", nextMode === "register" ? "/register" : "/login");
    setActiveMode(nextMode);
    setErrorMessage("");
    setSuccessMessage("");
    setVerificationEmail("");
    setPassword("");
    setShowPassword(false);
  }

  function switchMode(nextMode: AuthMode) {
    if (nextMode === activeMode || sheetState !== "idle" || loading) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyMode(nextMode);
      return;
    }

    setSheetState("leaving");
    window.setTimeout(() => {
      applyMode(nextMode);
      setSheetState("arriving");
      window.setTimeout(() => setSheetState("idle"), 620);
    }, 420);
  }
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true";
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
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
          name: `${firstName.trim()} ${lastName.trim()}`,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          contactPhone,
          email: normalizedEmail,
          password,
          callbackURL: "/account",
        });

        if (result.error) {
          setErrorMessage("ثبت‌نام انجام نشد. اطلاعات واردشده را بررسی کنید و دوباره تلاش کنید.");
          return;
        }

        router.replace("/account");
        router.refresh();
        return;
      }

      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        callbackURL: "/account",
      });

      if (result.error) {
        const code = String(result.error.code || "").toLowerCase();
        if (code.includes("email_not_verified")) {
          setVerificationEmail(email.trim().toLowerCase());
          setSuccessMessage("ایمیل شما هنوز تأیید نشده است. می‌توانید پیوند تأیید را دوباره ارسال کنید.");
        } else {
          setErrorMessage("ایمیل یا رمز عبور صحیح نیست.");
        }
        return;
      }

      router.replace("/account");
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
        callbackURL: "/account",
      });

      if (result.error) {
        const code = String(result.error.code || "").toLowerCase();
        setErrorMessage(
          code.includes("account_not_linked")
            ? "این ایمیل قبلاً با روش دیگری ثبت شده است. ابتدا با همان روش وارد شوید و از بخش امنیت حساب، Google را به‌صورت امن متصل کنید."
            : "ورود با Google انجام نشد. تنظیمات OAuth را بررسی کنید و دوباره تلاش کنید.",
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
        callbackURL: "/account",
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
    <main className="auth-page relative flex min-h-dvh items-center justify-center overflow-hidden bg-[var(--background)] px-3 py-[max(1.25rem,env(safe-area-inset-top))] sm:px-5 sm:py-10 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-[var(--primary)]/8 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-28 size-96 rounded-full bg-[var(--primary)]/8 blur-3xl" />

      <div className="auth-page__content relative z-10 w-full max-w-[1100px]">
        <div className="auth-paper-stage w-full" data-sheet-state={sheetState} aria-busy={sheetState !== "idle"}>
          <div aria-hidden="true" className="auth-paper-underlay auth-paper-underlay--back" />
          <div aria-hidden="true" className="auth-paper-underlay auth-paper-underlay--middle" />
          <section id="auth-paper-form" inert={sheetState !== "idle"} className="auth-paper grid min-w-0 w-full grid-cols-1 overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_28px_90px_rgba(115,66,82,0.16)] sm:rounded-[28px] lg:min-h-0 lg:grid-cols-[minmax(0,1.04fr)_minmax(320px,.96fr)]">
          <div className="auth-form-column min-w-0 w-full p-4 sm:p-7 md:p-9 lg:p-8 xl:p-10 2xl:p-12">
            <div className="auth-form-topbar">
              <div className="auth-mobile-brand lg:hidden">
                <span className="auth-mobile-brand__mark">ن</span>
                <span className="text-lg font-black tracking-tight">nuvera</span>
              </div>
              <Link
                href="/"
                aria-label="بازگشت به فروشگاه"
                className="auth-store-link"
              >
                <ArrowLeft size={15} />
                <span>بازگشت به فروشگاه</span>
              </Link>
              <ThemeToggle />
            </div>
            <div className="auth-heading mb-7">
              <span className="auth-heading__icon">
                {isRegister ? <UserRound size={22} /> : <Sparkles size={22} />}
              </span>
              <p className="mt-5 text-[10px] font-bold tracking-[0.16em] text-[var(--primary)] sm:text-xs sm:tracking-[0.18em]">
                {isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
              </p>
              <h1 className="mt-2 max-w-[22ch] text-[clamp(1.45rem,3.2vw,2.1rem)] font-black leading-[1.5] tracking-tight text-pretty text-[var(--foreground)]">
                {isRegister ? "به خانوادهٔ نوورا بپیوندید" : "خوش برگشتید"}
              </h1>
              <p className="mt-2 max-w-[42ch] text-[clamp(.84rem,1vw,.94rem)] leading-7 text-pretty text-[var(--muted)] sm:leading-8">
                {isRegister
                  ? "برای مدیریت خریدها و نشانی‌های خود، حساب کاربری بسازید."
                  : "برای ادامهٔ خرید و دسترسی به حساب و سفارش‌های خود وارد شوید."}
              </p>
            </div>

            {!isRegister && (
              <div className="auth-mobile-methods mb-5 grid min-w-0 grid-cols-2 gap-1 sm:mb-6" aria-label="روش ورود">
                <span className="auth-method-option auth-method-option--active">
                  <Mail size={15} />
                  ورود با ایمیل
                </span>
                <span
                  aria-disabled="true"
                  title="ورود با شماره موبایل و رمز یک‌بارمصرف در حال آماده‌سازی است"
                  className="auth-method-option auth-method-option--soon"
                >
                  <Phone size={14} />
                  <span>ورود با موبایل</span>
                  <small>به‌زودی</small>
                </span>
              </div>
            )}

            {passwordReset && !isRegister && (
              <div role="status" className="mb-5 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>رمز عبور با موفقیت تغییر کرد. اکنون با رمز جدید وارد شوید.</span>
              </div>
            )}

            {successMessage && (
              <div role="status" className="mb-5 flex min-w-0 gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[13px] leading-7 sm:text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 size={18} className="mt-1 shrink-0" />
                <div className="min-w-0 break-words">
                  {successMessage}
                  {verificationEmail && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void resendVerificationEmail()}
                      className="mt-2 block font-bold underline decoration-dotted underline-offset-4 disabled:opacity-50"
                    >
                      ارسال دوبارهٔ پیوند تأیید
                    </button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} data-mode={isRegister ? "register" : "login"} className="auth-credentials-form grid min-w-0 gap-4 sm:gap-[18px]">
              {isRegister && (
                <>
                  <label className="grid min-w-0 gap-2">
                    <span className="text-sm font-semibold">نام</span>
                    <span className="relative block">
                      <UserRound aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        placeholder="نام"
                        className={inputClass + " pr-11"}
                      />
                    </span>
                  </label>
                  <label className="grid min-w-0 gap-2">
                    <span className="text-sm font-semibold">نام خانوادگی</span>
                    <span className="relative block">
                      <UserRound aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        placeholder="نام خانوادگی"
                        className={inputClass + " pr-11"}
                      />
                    </span>
                  </label>
                  <label className="grid min-w-0 gap-2">
                    <span className="text-sm font-semibold">شماره موبایل</span>
                    <span className="relative block">
                      <Phone aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                      <input
                        required
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        autoComplete="tel"
                        value={contactPhone}
                        onChange={(event) => setContactPhone(event.target.value)}
                        placeholder="09123456789"
                        className={inputClass + " pr-11 text-left"}
                      />
                    </span>
                    <span className="text-[11px] leading-5 text-[var(--muted)]">
                      شماره برای هماهنگی سفارش ثبت می‌شود؛ ورود پیامکی تا فعال‌شدن سرویس در دسترس نیست.
                    </span>
                  </label>
                </>
              )}

              <label className="grid min-w-0 gap-2">
                  <span className="text-sm font-semibold">نام و نام خانوادگی</span>
                  <span className="relative block">
                    <UserRound aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="نام شما"
                      className={inputClass + " pr-11"}
                    />
                  </span>
                </label>
              )}

              <label className="grid min-w-0 gap-2">
                <span className="text-sm font-semibold">آدرس ایمیل</span>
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
                    className={inputClass + " pr-11 text-left"}
                  />
                </span>
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold">رمز عبور</span>
                <span className="relative block">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={18} />
                  <input
                    required
                    minLength={8}
                    maxLength={128}
                    type={showPassword ? "text" : "password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="حداقل ۸ کاراکتر"
                    className={inputClass + " px-11"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                    aria-pressed={showPassword}
                    className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
                {isRegister && (
                  <span className="text-[11px] leading-5 text-[var(--muted)]">
                    حداقل ۸ نویسه انتخاب کنید و از رمز عبور قابل حدس استفاده نکنید.
                  </span>
                )}
              </label>

              {errorMessage && (
                <p role="alert" className="break-words rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] leading-6 sm:text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white shadow-md shadow-[var(--primary)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] hover:shadow-lg hover:shadow-[var(--primary)]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-65"
              >
                {loading ? <LoaderCircle size={18} className="animate-spin" /> : null}
                {loading ? "لطفاً صبر کنید..." : isRegister ? "ساخت حساب کاربری" : "ورود به حساب"}
                {!loading && <ArrowLeft size={17} />}
              </button>
            </form>

            {!isRegister && (
              <div className="auth-forgot-link mt-3 text-left">
                <Link href="/forgot-password" className="rounded text-xs font-bold text-[var(--primary-dark)] underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
                  رمز عبور را فراموش کرده‌اید؟
                </Link>
              </div>
            )}

            {googleEnabled && (
              <div className="auth-google-method">
                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[var(--border)]" />
                  <span className="text-xs text-[var(--muted)]">یا ادامه با</span>
                  <span className="h-px flex-1 bg-[var(--border)]" />
                </div>
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={loading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:opacity-60"
                >
                  <Globe size={18} />
                  ادامه با حساب Google
                </button>
              </div>
            )}

            <p className="auth-mode-switch mt-6 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-t border-[var(--border)] pt-5 text-center text-[13px] leading-7 text-[var(--muted)] sm:mt-7 sm:text-sm">
              {isRegister ? "قبلاً حساب ساخته‌اید؟" : "هنوز حساب کاربری ندارید؟"}{" "}
              <button
                type="button"
                aria-controls="auth-paper-form"
                onClick={() => switchMode(isRegister ? "login" : "register")}
                disabled={sheetState !== "idle" || loading}
                className="font-black text-[var(--primary-dark)] underline-offset-4 transition hover:underline disabled:cursor-wait disabled:opacity-60"
              >
                {isRegister ? "وارد شوید" : "ثبت‌نام کنید"}
              </button>
            </p>

            <p className="auth-security-note mt-4 flex items-center justify-center gap-2 text-[11px]">
              <ShieldCheck size={14} />
              اطلاعات حساب شما به‌صورت امن نگهداری می‌شود.
            </p>
          </div>

          <AuthBrandPanel isRegister={isRegister} />
          </section>
        </div>
      </div>
    </main>
  );
}
