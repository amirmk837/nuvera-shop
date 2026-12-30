"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Link2, MonitorSmartphone, ShieldCheck } from "lucide-react";

import { authClient } from "@/lib/auth-client";

type SessionItem = {
  token: string;
  createdAt: string | Date;
  expiresAt: string | Date;
  ipAddress?: string | null;
  userAgent?: string | null;
};

function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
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
        revokeOtherSessions: true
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
        callbackURL: "/account"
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
    <div className="mt-8 grid gap-6">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <MonitorSmartphone size={19} className="text-[var(--primary)]" />
          <h2 className="font-bold">نشست‌های فعال</h2>
        </div>
        <p className="mb-4 text-sm leading-7 text-[var(--muted)]">
          می‌توانید نشست‌های دیگر را از حساب خود خارج کنید. نشست فعلی قابل خاتمه از این فهرست نیست.
        </p>
        {loadingSessions ? (
          <p className="text-sm text-[var(--muted)]">در حال دریافت نشست‌ها...</p>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">نشست فعالی برای نمایش وجود ندارد.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((item) => {
              const isCurrent = item.token === current?.session.token;
              return (
                <div key={item.token} className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span>{isCurrent ? "این دستگاه" : "دستگاه دیگر"}</span>
                      {isCurrent && <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[11px] text-[var(--primary)]">نشست فعلی</span>}
                    </div>
                    <p className="mt-1 break-all text-xs leading-6 text-[var(--muted)]">
                      {item.userAgent || "مرورگر ناشناخته"} · انقضا: {formatDate(item.expiresAt)}
                    </p>
                  </div>
                  {!isCurrent && (
                    <button type="button" disabled={busy} onClick={() => void revokeSession(item.token)} className="shrink-0 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--muted)] hover:border-red-300 hover:text-red-600 disabled:opacity-50">
                      خروج از این دستگاه
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <button type="button" disabled={busy || sessions.length < 2} onClick={() => void revokeOtherSessions()} className="mt-4 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-bold hover:border-[var(--primary)] disabled:opacity-50">
          خروج از همه دستگاه‌های دیگر
        </button>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound size={19} className="text-[var(--primary)]" />
          <h2 className="font-bold">تغییر رمز عبور</h2>
        </div>
        <form onSubmit={changePassword} className="grid gap-3 sm:grid-cols-2">
          <input required type="password" autoComplete="current-password" minLength={8} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="رمز عبور فعلی" className="h-11 rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus:border-[var(--primary)]" />
          <span className="hidden sm:block" />
          <input required type="password" autoComplete="new-password" minLength={8} maxLength={128} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="رمز عبور جدید" className="h-11 rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus:border-[var(--primary)]" />
          <input required type="password" autoComplete="new-password" minLength={8} maxLength={128} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="تکرار رمز عبور جدید" className="h-11 rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus:border-[var(--primary)]" />
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
              {busy ? "در حال انجام..." : "ذخیره رمز عبور"}
            </button>
          </div>
        </form>
      </section>

      {process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true" && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-3 flex items-center gap-2">
            <Link2 size={19} className="text-[var(--primary)]" />
            <h2 className="font-bold">اتصال حساب Google</h2>
          </div>
          <p className="mb-4 text-sm leading-7 text-[var(--muted)]">
            اتصال حساب فقط پس از ورود به حساب فعلی و تأیید در Google انجام می‌شود.
          </p>
          <button type="button" disabled={busy} onClick={() => void linkGoogle()} className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-bold hover:border-[var(--primary)] disabled:opacity-50">
            اتصال حساب Google
          </button>
        </section>
      )}

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"><ShieldCheck className="ml-1 inline" size={16} />{notice}</p>}
      {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{errorMessage}</p>}
    </div>
  );
}
