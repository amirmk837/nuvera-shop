"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  Link2,
  LoaderCircle,
  LogOut,
  MonitorSmartphone,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type SessionItem = {
  token: string;
  createdAt: string | Date;
  expiresAt: string | Date;
  ipAddress?: string | null;
  userAgent?: string | null;
};

const inputClass =
  "h-11 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/55 px-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/45 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10";

function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function PanelHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex min-w-0 items-start gap-3 border-b border-[var(--border)] pb-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
        <Icon size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="break-words font-black">{title}</h2>
        <p className="mt-1 max-w-[58ch] text-[11px] leading-6 text-pretty text-[var(--muted)]">{description}</p>
      </div>
    </div>
  );
}

export function AccountSecurity() {
  const router = useRouter();
  const { data: current } = authClient.useSession();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const refreshSessions = useCallback(async () => {
    try {
      const result = await authClient.listSessions();
      setSessions(Array.isArray(result.data) ? result.data as SessionItem[] : []);
    } catch {
      setErrorMessage("دریافت فهرست نشست‌ها انجام نشد.");
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void authClient.listSessions()
      .then((result) => {
        if (active) {
          setSessions(Array.isArray(result.data) ? result.data as SessionItem[] : []);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMessage("دریافت فهرست نشست‌ها انجام نشد.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingSessions(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function revokeOtherSessions() {
    setBusy(true);
    setErrorMessage("");
    setNotice("");
    try {
      const result = await authClient.revokeOtherSessions();
      if (result.error) {
        setErrorMessage("خروج از نشست‌های دیگر انجام نشد.");
      } else {
        setNotice("نشست‌های دیگر با موفقیت خاتمه یافتند.");
        await refreshSessions();
      }
    } catch {
      setErrorMessage("در حال حاضر امکان مدیریت نشست‌ها وجود ندارد.");
    } finally {
      setBusy(false);
    }
  }

  async function revokeSession(token: string) {
    setBusy(true);
    setErrorMessage("");
    setNotice("");
    try {
      const result = await authClient.revokeSession({ token });
      if (result.error) {
        setErrorMessage("خاتمه دادن به این نشست انجام نشد.");
      } else {
        setNotice("نشست انتخاب‌شده خاتمه یافت.");
        await refreshSessions();
      }
    } catch {
      setErrorMessage("در حال حاضر امکان مدیریت نشست‌ها وجود ندارد.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setNotice("");

    if (newPassword !== confirmPassword) {
      setErrorMessage("تکرار رمز عبور با رمز جدید یکسان نیست.");
      return;
    }

    setBusy(true);
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        setErrorMessage("تغییر رمز عبور انجام نشد. رمز فعلی را بررسی کنید.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setNotice("رمز عبور تغییر کرد و نشست‌های دیگر خاتمه یافتند.");
        await refreshSessions();
        router.refresh();
      }
    } catch {
      setErrorMessage("در حال حاضر امکان تغییر رمز عبور وجود ندارد.");
    } finally {
      setBusy(false);
    }
  }

  async function linkGoogle() {
    setBusy(true);
    setErrorMessage("");
    try {
      const result = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/account/security",
      });

      if (result.error) {
        setErrorMessage("اتصال حساب Google انجام نشد.");
        setBusy(false);
      }
    } catch {
      setErrorMessage("اتصال حساب Google در دسترس نیست.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_28px_rgba(90,48,64,0.035)] sm:p-6">
        <PanelHeading
          icon={MonitorSmartphone}
          title="نشست‌های فعال"
          description="دستگاه‌هایی را که به حساب شما وارد شده‌اند بررسی و مدیریت کنید."
        />
        <div className="mb-4 rounded-xl border border-[var(--primary)]/10 bg-[var(--surface-soft)]/75 px-3.5 py-3 text-[11px] leading-6 text-pretty text-[var(--muted)] sm:text-xs">
          نشست فعلی قابل خاتمه از این فهرست نیست. در صورت مشاهدهٔ دستگاه ناشناس، دسترسی آن را قطع کنید و رمز عبور خود را تغییر دهید.
        </div>

        {loadingSessions ? (
          <div className="flex min-w-0 items-center gap-2 rounded-xl bg-[var(--background)] px-3 py-5 text-[13px] text-[var(--muted)] sm:px-4 sm:text-sm">
            <LoaderCircle size={16} className="animate-spin" />
            در حال دریافت نشست‌ها...
          </div>
        ) : sessions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-5 text-center text-sm text-[var(--muted)]">
            نشست فعالی برای نمایش وجود ندارد.
          </p>
        ) : (
          <div className="space-y-3">
            {sessions.map((item) => {
              const isCurrent = item.token === current?.session.token;
              return (
                <div
                  key={item.token}
                  className="flex min-w-0 flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/55 p-3.5 transition hover:border-[var(--primary)]/35 sm:p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[var(--muted)]">
                      <MonitorSmartphone size={16} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                        <span>{isCurrent ? "این دستگاه" : "دستگاه دیگر"}</span>
                        {isCurrent && (
                          <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary-dark)]">
                            نشست فعلی
                          </span>
                        )}
                      </div>
                      <p className="mt-1 break-words text-[11px] leading-6 text-[var(--muted)]">
                        {item.userAgent || "مرورگر ناشناخته"}
                      </p>
                      <p className="break-words text-[10px] leading-6 text-[var(--muted)]">
                        شروع: {formatDate(item.createdAt)} · انقضا: {formatDate(item.expiresAt)}
                      </p>
                    </div>
                  </div>
                  {!isCurrent && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void revokeSession(item.token)}
                      className="inline-flex min-h-9 max-w-full shrink-0 flex-wrap items-center justify-center gap-1.5 self-start rounded-lg border border-red-200 bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:hover:bg-red-950/30 md:self-center sm:text-xs"
                    >
                      <LogOut size={14} />
                      خروج از این دستگاه
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          disabled={busy || sessions.length < 2}
          onClick={() => void revokeOtherSessions()}
          className="mt-4 inline-flex min-h-10 max-w-full items-center justify-center rounded-xl border border-[var(--border)] px-3 py-2 text-[11px] font-bold leading-5 transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-xs"
        >
          خروج از همهٔ دستگاه‌های دیگر
        </button>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_28px_rgba(90,48,64,0.035)] sm:p-6">
        <PanelHeading
          icon={KeyRound}
          title="تغییر رمز عبور"
          description="برای امنیت بیشتر، از رمز طولانی و غیرقابل حدس استفاده کنید."
        />
        <form onSubmit={changePassword} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className="grid gap-2 sm:col-span-2">
            <span className="text-xs font-bold">رمز عبور فعلی</span>
            <input
              required
              type="password"
              autoComplete="current-password"
              minLength={8}
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="رمز فعلی حساب"
              className={inputClass}
            />
          </label>
          <label className="grid gap-2">
            <span className="text-xs font-bold">رمز عبور جدید</span>
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="حداقل ۸ کاراکتر"
              className={inputClass}
            />
          </label>
          <label className="grid gap-2">
            <span className="text-xs font-bold">تکرار رمز جدید</span>
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="رمز جدید را تکرار کنید"
              className={inputClass}
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[13px] font-bold sm:px-5 sm:text-sm text-white shadow-sm shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-50"
            >
              {busy && <LoaderCircle size={16} className="animate-spin" />}
              {busy ? "در حال انجام..." : "ذخیره رمز عبور"}
            </button>
          </div>
        </form>
      </section>

      {process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true" && (
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_28px_rgba(90,48,64,0.035)] sm:p-6">
          <PanelHeading
            icon={Link2}
            title="اتصال حساب Google"
            description="اتصال حساب فقط پس از ورود به حساب فعلی و تأیید در Google انجام می‌شود."
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void linkGoogle()}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-bold transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] disabled:opacity-50"
          >
            اتصال حساب Google
          </button>
        </section>
      )}

      {notice && (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 shrink-0" size={16} />
          {notice}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
