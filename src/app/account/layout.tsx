import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import { redirect } from "next/navigation";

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
    <main className="min-h-dvh bg-[var(--background)] px-4 py-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-12 rounded-2xl bg-[var(--surface)]" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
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

  const navigation = [
    { href: "/account", label: "نمای کلی", icon: UserRound },
    { href: "/account/profile", label: "اطلاعات شخصی", icon: UserRound },
    { href: "/account/addresses", label: "نشانی‌های من", icon: MapPin },
    { href: "/account/orders", label: "سفارش‌های من", icon: Package },
    { href: "/account/security", label: "امنیت حساب", icon: ShieldCheck },
  ];

  return (
    <main className="min-h-dvh bg-[var(--background)] px-3 py-5 sm:px-5 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-sm sm:px-5">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="صفحه اصلی نوورا" className="grid size-10 place-items-center rounded-xl bg-[var(--surface-soft)] text-lg font-black text-[var(--primary)]">
              ن
            </Link>
            <div>
              <p className="font-black tracking-tight">حساب کاربری نوورا</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{session.user.name}</p>
            </div>
          </div>
          <Link href="/" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--muted)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]">
            بازگشت به فروشگاه <ArrowLeft size={15} />
          </Link>
        </header>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 lg:sticky lg:top-5">
            <p className="px-3 pb-2 pt-1 text-[11px] font-bold tracking-wide text-[var(--muted)]">فضای مشتری</p>
            <nav aria-label="بخش‌های حساب کاربری" className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
              {navigation.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex min-h-10 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)]"
                >
                  <Icon size={16} />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>

          <section className="min-w-0">{children}</section>
        </div>
      </div>
    </main>
  );
}
