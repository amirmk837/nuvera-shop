import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-session";
import { hasAdminPanelAccess, hasUserPermission } from "@/lib/authorization";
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
  const currentUser = await requireUser();

  if (!(await hasAdminPanelAccess(currentUser.id, currentUser.role))) {
    redirect("/account");
  }

  const [canReadProducts, canManageCategories, canManageRoles, canViewAudit, canManageShipping, canViewPayments] =
    await Promise.all([
      hasUserPermission(currentUser.id, currentUser.role, "products.read"),
      hasUserPermission(currentUser.id, currentUser.role, "categories.manage"),
      hasUserPermission(currentUser.id, currentUser.role, "users.manage_roles"),
      hasUserPermission(currentUser.id, currentUser.role, "settings.manage"),
      hasUserPermission(currentUser.id, currentUser.role, "shipping.manage"),
      hasUserPermission(currentUser.id, currentUser.role, "payments.read"),
    ]);

  return (
    <div className="min-h-dvh bg-[var(--background)]">
      <AdminNavigation
        canReadProducts={canReadProducts}
        canManageCategories={canManageCategories}
        canManageRoles={canManageRoles}
        canViewAudit={canViewAudit}
        canManageShipping={canManageShipping}
        canViewPayments={canViewPayments}
      />
      {children}
    </div>
  );
}
