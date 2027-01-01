import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { AccountNavigation } from "@/features/account/components/account-navigation";
import { getCurrentSession } from "@/lib/auth-session";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccountShellFallback />}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}

function AccountShellFallback() {
  return (
    <main className="min-h-dvh bg-[var(--background)] px-3 py-6 sm:px-5 sm:py-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-16 rounded-2xl bg-[var(--surface)]" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[248px_minmax(0,1fr)]">
          <div className="h-72 rounded-2xl bg-[var(--surface)]" />
          <div className="h-[520px] rounded-2xl bg-[var(--surface)]" />
        </div>
      </div>
    </main>
  );
}

async function AccountShell({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "admin") {
    redirect("/admin");
  }

  const initial = session.user.name.trim().charAt(0) || "ن";

  return (
    <main className="min-h-dvh bg-[var(--background)] px-3 py-[max(1.25rem,env(safe-area-inset-top))] sm:px-5 sm:py-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 shadow-[0_8px_28px_rgba(90,48,64,0.045)] sm:gap-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              aria-label="صفحه اصلی نوورا"
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-xl font-black text-[var(--primary)] ring-1 ring-[var(--primary)]/10 transition hover:scale-[1.03]"
            >
              ن
            </Link>
            <div className="min-w-0">
              <p className="text-[13px] font-black tracking-tight sm:text-sm">حساب کاربری نوورا</p>
              <p className="mt-0.5 truncate text-xs text-[var(--muted)]">مدیریت اطلاعات و خریدهای شما</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden min-w-0 items-center gap-2 rounded-xl bg-[var(--background)] px-3 py-2 sm:flex">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--surface-soft)] text-sm font-black text-[var(--primary-dark)]">
                {initial}
              </span>
              <span className="max-w-40 truncate text-xs font-semibold text-[var(--foreground)]">{session.user.name}</span>
            </div>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] px-2.5 py-2 text-[11px] font-bold sm:gap-2 sm:px-3 sm:text-xs text-[var(--muted)] transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <span className="hidden sm:inline">بازگشت به فروشگاه</span>
              <span className="sm:hidden">فروشگاه</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
        </header>

        <div className="mt-4 grid min-w-0 items-start gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-[248px_minmax(0,1fr)]">
          <aside className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 shadow-[0_8px_28px_rgba(90,48,64,0.035)] lg:sticky lg:top-5 lg:p-3">
            <div className="hidden items-center gap-2 px-3 pb-3 pt-2 lg:flex">
              <span className="grid size-8 place-items-center rounded-lg bg-[var(--surface-soft)] text-[var(--primary)]">
                <ShieldCheck size={16} />
              </span>
              <div>
                <p className="text-xs font-bold">فضای مشتری</p>
                <p className="mt-0.5 text-[10px] text-[var(--muted)]">حساب شخصی شما</p>
              </div>
            </div>
            <AccountNavigation />
            <div className="mt-3 hidden rounded-xl bg-[var(--background)] px-3 py-3 lg:block">
              <p className="text-[11px] font-semibold text-[var(--foreground)]">به نوورا خوش آمدید</p>
              <p className="mt-1 text-[10px] leading-5 text-[var(--muted)]">
                اطلاعات و نشانی‌های خود را به‌روز نگه دارید تا خرید آسان‌تری داشته باشید.
              </p>
            </div>
          </aside>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </main>
  );
}
