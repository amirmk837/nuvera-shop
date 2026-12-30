import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-session";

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
      <div className="mx-auto h-64 max-w-4xl animate-pulse rounded-3xl bg-[var(--surface)]" />
    </main>
  );
}

async function AdminAccess({ children }: { children: ReactNode }) {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect("/account");
  }

  return children;
}
