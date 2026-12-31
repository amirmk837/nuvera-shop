import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-session";
import { AdminNavigation } from "@/features/admin/components/admin-navigation";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminGuardFallback />}>
      <AdminAccess>{children}</AdminAccess>
    </Suspense>
  );
}

function AdminGuardFallback() {
  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-8">
      <div className="mx-auto h-16 max-w-6xl animate-pulse rounded-2xl bg-[var(--surface)]" />
      <div className="mx-auto mt-6 h-64 max-w-6xl animate-pulse rounded-3xl bg-[var(--surface)]" />
    </main>
  );
}

async function AdminAccess({ children }: { children: ReactNode }) {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect("/account");
  }

  return (
    <div className="min-h-dvh bg-[var(--background)]">
      <AdminNavigation />
      {children}
    </div>
  );
}
