import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AccountSecurity } from "@/features/auth/components/account-security";
import { getCurrentSession } from "@/lib/auth-session";
import type { UserRole } from "@/lib/db/auth-schema";

const roleLabels: Record<UserRole, string> = {
  customer: "مشتری",
  support: "پشتیبان",
  manager: "مدیر فروشگاه",
  admin: "مدیر کل"
};

export const metadata = { title: "حساب کاربری" };

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountContent />
    </Suspense>
  );
}

function AccountLoading() {
  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="h-5 w-32 animate-pulse rounded bg-[var(--surface-soft)]" />
        <div className="mt-5 h-40 animate-pulse rounded-2xl bg-[var(--surface)]" />
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-[var(--surface)]" />
      </div>
    </main>
  );
}

async function AccountContent() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role as UserRole;

  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--primary)]">
          بازگشت به فروشگاه
        </Link>
        <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--primary)]">NUVERA</p>
          <h1 className="mt-2 text-2xl font-bold">حساب کاربری</h1>
          <p className="mt-5 text-lg font-semibold">{session.user.name}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{session.user.email}</p>
          <p className="mt-3 inline-flex rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
            نقش: {roleLabels[role] ?? roleLabels.customer}
          </p>
        </section>
        <AccountSecurity />
      </div>
    </main>
  );
}
