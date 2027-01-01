import { desc, eq } from "drizzle-orm";

import { requirePermission } from "@/lib/authorization";
import { db } from "@/lib/db";
import { adminAuditLog, user } from "@/lib/db/auth-schema";

export const metadata = { title: "گزارش رویدادهای مدیریتی" };

const actionLabels: Record<string, string> = {
  "admin.roles.created": "ایجاد نقش",
  "admin.roles.updated": "ویرایش مجوزهای نقش",
  "admin.roles.deleted": "حذف نقش",
  "admin.users.role_updated": "تغییر نقش حساب",
  "catalog.product.created": "ایجاد محصول",
  "catalog.product.updated": "ویرایش محصول",
  "catalog.category.created": "ایجاد دسته‌بندی",
};

export default async function AdminAuditPage() {
  await requirePermission("settings.manage");

  const rows = await db
    .select({
      id: adminAuditLog.id,
      action: adminAuditLog.action,
      resourceType: adminAuditLog.resourceType,
      resourceId: adminAuditLog.resourceId,
      beforeData: adminAuditLog.beforeData,
      afterData: adminAuditLog.afterData,
      createdAt: adminAuditLog.createdAt,
      actorName: user.name,
    })
    .from(adminAuditLog)
    .leftJoin(user, eq(adminAuditLog.actorUserId, user.id))
    .orderBy(desc(adminAuditLog.createdAt))
    .limit(100);

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
      <header className="mb-6">
        <p className="text-[10px] font-black tracking-[0.2em] text-[var(--primary)]">ADMIN AUDIT TRAIL</p>
        <h1 className="mt-2 text-2xl font-black">گزارش رویدادهای مدیریتی</h1>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          آخرین ۱۰۰ تغییر ثبت‌شده در نقش‌ها، دسترسی حساب‌ها و کاتالوگ. جزئیات محرمانهٔ احراز هویت یا رمزهای عبور در این گزارش ذخیره نمی‌شوند.
        </p>
      </header>

      <section className="grid gap-3">
        {rows.map((entry) => (
          <article key={entry.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-black">{actionLabels[entry.action] ?? entry.action}</h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {entry.actorName ?? "حساب حذف‌شده"} · {entry.resourceType}
                  {entry.resourceId ? " · " + entry.resourceId : ""}
                </p>
              </div>
              <time className="shrink-0 text-[10px] text-[var(--muted)]">
                {new Intl.DateTimeFormat("fa-IR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(entry.createdAt)}
              </time>
            </div>
            {(entry.beforeData || entry.afterData) && (
              <details className="mt-3 border-t border-[var(--border)] pt-3">
                <summary className="cursor-pointer text-xs font-bold text-[var(--primary-dark)]">مشاهدهٔ جزئیات تغییر</summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {entry.beforeData && (
                    <div>
                      <p className="mb-1 text-[10px] font-bold text-[var(--muted)]">قبل</p>
                      <pre dir="ltr" className="overflow-x-auto rounded-xl bg-[var(--background)] p-3 text-[10px] leading-5">{JSON.stringify(entry.beforeData, null, 2)}</pre>
                    </div>
                  )}
                  {entry.afterData && (
                    <div>
                      <p className="mb-1 text-[10px] font-bold text-[var(--muted)]">بعد</p>
                      <pre dir="ltr" className="overflow-x-auto rounded-xl bg-[var(--background)] p-3 text-[10px] leading-5">{JSON.stringify(entry.afterData, null, 2)}</pre>
                    </div>
                  )}
                </div>
              </details>
            )}
          </article>
        ))}
        {rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--muted)]">
            هنوز رویداد مدیریتی ثبت نشده است.
          </div>
        )}
      </section>
    </main>
  );
}
