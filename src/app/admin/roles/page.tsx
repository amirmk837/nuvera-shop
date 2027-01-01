import { asc, desc, eq, ne } from "drizzle-orm";
import { requirePermission } from "@/lib/authorization";
import { db } from "@/lib/db";
import {
  adminRole,
  adminRolePermission,
  user,
} from "@/lib/db/auth-schema";
import {
  AUTH_PERMISSIONS,
  AUTH_PERMISSION_LABELS,
} from "@/features/auth/permissions";
import {
  assignUserAdminRoleAction,
  createAdminRoleAction,
  deleteAdminRoleAction,
  updateAdminRoleAction,
} from "@/features/admin/roles/actions";

export const metadata = { title: "نقش‌ها و دسترسی‌ها" };

const noticeLabels: Record<string, string> = {
  created: "نقش جدید ایجاد شد.",
  updated: "تغییرات نقش ذخیره شد.",
  deleted: "نقش حذف شد.",
  assigned: "دسترسی حساب به‌روزرسانی شد.",
};
const errorLabels: Record<string, string> = {
  validation: "اطلاعات واردشده یا مجوزهای انتخاب‌شده معتبر نیستند.",
  duplicate: "کلید این نقش قبلاً ثبت شده است.",
  save: "ذخیره تغییرات انجام نشد.",
  missing: "نقش انتخاب‌شده پیدا نشد.",
  system: "نقش سیستمی قابل حذف نیست.",
  assigned: "ابتدا نقش را از حساب‌های متصل جدا کنید.",
  user_missing: "حسابی با این ایمیل پیدا نشد.",
  root_admin: "نقش مدیر اصلی از این بخش قابل تغییر نیست.",
  role_required: "برای حساب پشتیبانی یا مدیر اجرایی باید یک نقش انتخاب کنید.",
  role_unavailable: "نقش انتخاب‌شده وجود ندارد یا غیرفعال است.",
  email: "آدرس ایمیل معتبر وارد کنید.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminRolesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requirePermission("users.manage_roles");
  const query = await searchParams;
  const notice = typeof query.created === "string"
    ? "created"
    : typeof query.updated === "string"
      ? "updated"
      : typeof query.deleted === "string"
        ? "deleted"
        : typeof query.assigned === "string"
          ? "assigned"
          : null;
  const error = typeof query.error === "string" ? query.error : null;

  const [roleRows, grantRows, staffUsers, assignedRows] = await Promise.all([
    db.select().from(adminRole).orderBy(asc(adminRole.name)),
    db.select().from(adminRolePermission),
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        adminRoleId: user.adminRoleId,
        adminRoleName: adminRole.name,
      })
      .from(user)
      .leftJoin(adminRole, eq(user.adminRoleId, adminRole.id))
      .where(ne(user.role, "admin"))
      .orderBy(desc(user.createdAt))
      .limit(30),
    db
      .select({ roleId: user.adminRoleId })
      .from(user)
      .where(ne(user.role, "customer")),
  ]);

  const assignedCounts = new Map<string, number>();
  for (const item of assignedRows) {
    if (item.roleId) {
      assignedCounts.set(item.roleId, (assignedCounts.get(item.roleId) ?? 0) + 1);
    }
  }

  const roles = roleRows.map((role) => ({
    ...role,
    permissions: grantRows
      .filter((grant) => grant.roleId === role.id)
      .map((grant) => grant.permissionCode),
    assignedCount: assignedCounts.get(role.id) ?? 0,
  }));

  return (
    <main className="mx-auto min-h-[calc(100dvh-64px)] max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
      <header className="mb-6">
        <p className="text-[10px] font-black tracking-[0.2em] text-[var(--primary)]">ACCESS CONTROL</p>
        <h1 className="mt-2 text-2xl font-black">نقش‌ها و دسترسی‌ها</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--muted)]">
          نقش‌های مدیریتی را تعریف کنید، مجوزهای هر نقش را تغییر دهید و آن را به حساب‌های پشتیبانی یا مدیر اجرایی اختصاص دهید. نقش مدیر اصلی از این بخش قابل تغییر نیست.
        </p>
      </header>

      {notice && (
        <p role="status" className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          {noticeLabels[notice]}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {errorLabels[error] ?? "عملیات انجام نشد."}
        </p>
      )}

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <h2 className="text-base font-black">ایجاد نقش سفارشی</h2>
        <form action={createAdminRoleAction} className="mt-5 grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-bold">
              کلید انگلیسی نقش
              <input name="key" required minLength={3} maxLength={40} pattern="[a-z][a-z0-9_-]{2,39}" placeholder="inventory_editor" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
            </label>
            <label className="grid gap-2 text-xs font-bold">
              نام نمایشی
              <input name="name" required minLength={2} maxLength={80} placeholder="مدیر انبار" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
            </label>
          </div>
          <label className="grid gap-2 text-xs font-bold">
            توضیح نقش
            <input name="description" maxLength={300} placeholder="وظایف و محدودهٔ دسترسی این نقش" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
          </label>
          <PermissionChecklist />
          <button className="min-h-11 justify-self-start rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)]">
            ایجاد نقش
          </button>
        </form>
      </section>

      <section className="mt-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-black">نقش‌های ثبت‌شده</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">{roles.length} نقش، شامل نقش‌های سیستمی اولیه</p>
          </div>
        </div>

        <div className="grid gap-4">
          {roles.map((role) => (
            <article key={role.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-black">{role.name}</h3>
                    <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--muted)]">{role.key}</span>
                    {role.isSystem && <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">سیستمی</span>}
                    {!role.isActive && <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-700 dark:text-red-300">غیرفعال</span>}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">{role.description || "بدون توضیح"} · {role.assignedCount} حساب متصل</p>
                </div>
              </div>

              <form action={updateAdminRoleAction} className="grid gap-4">
                <input type="hidden" name="roleId" value={role.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-2 text-xs font-bold">
                    نام نقش
                    <input name="name" required minLength={2} maxLength={80} defaultValue={role.name} className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
                  </label>
                  <label className="grid gap-2 text-xs font-bold">
                    توضیح
                    <input name="description" maxLength={300} defaultValue={role.description ?? ""} className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
                  </label>
                </div>
                {!role.isSystem && (
                  <label className="flex items-center gap-2 text-xs font-bold">
                    <input type="checkbox" name="isActive" defaultChecked={role.isActive} className="size-4 accent-[var(--primary)]" />
                    نقش فعال باشد
                  </label>
                )}
                <PermissionChecklist selected={role.permissions} />
                <div className="flex flex-wrap gap-2">
                  <button className="min-h-10 rounded-xl bg-[var(--primary)] px-4 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)]">
                    ذخیرهٔ نقش
                  </button>
                </div>
              </form>

              {!role.isSystem && role.assignedCount === 0 && (
                <form action={deleteAdminRoleAction} className="mt-3 border-t border-[var(--border)] pt-3">
                  <input type="hidden" name="roleId" value={role.id} />
                  <button className="min-h-9 rounded-lg px-3 text-xs font-bold text-red-600 transition hover:bg-red-500/5">
                    حذف نقش
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mt-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <h2 className="text-base font-black">اختصاص نقش به حساب</h2>
        <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
          ایمیل حساب را وارد کنید. برای تبدیل حساب به پشتیبانی یا مدیر اجرایی، یک نقش فعال انتخاب کنید. حساب مدیر اصلی در این فرم قابل تغییر نیست.
        </p>
        <form action={assignUserAdminRoleAction} className="mt-5 grid gap-3 sm:grid-cols-3">
          <label className="grid gap-2 text-xs font-bold">
            ایمیل حساب
            <input name="email" type="email" required placeholder="user@example.com" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal" />
          </label>
          <label className="grid gap-2 text-xs font-bold">
            نوع حساب
            <select name="staffRole" defaultValue="support" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal">
              <option value="customer">مشتری (لغو نقش مدیریتی)</option>
              <option value="support">پشتیبانی</option>
              <option value="manager">مدیر اجرایی</option>
            </select>
          </label>
          <label className="grid gap-2 text-xs font-bold">
            نقش دسترسی
            <select name="adminRoleId" defaultValue="system-support" className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-normal">
              <option value="">بدون نقش</option>
              {roles.filter((role) => role.isActive).map((role) => (
                <option key={role.id} value={role.id}>{role.name} ({role.key})</option>
              ))}
            </select>
          </label>
          <button className="min-h-11 justify-self-start rounded-xl bg-[var(--primary)] px-5 text-xs font-bold text-white transition hover:bg-[var(--primary-dark)] sm:col-span-3">
            اعمال دسترسی
          </button>
        </form>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--border)]">
          <table className="w-full min-w-[620px] text-right text-xs">
            <thead className="bg-[var(--background)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-bold">حساب</th>
                <th className="px-4 py-3 font-bold">نوع</th>
                <th className="px-4 py-3 font-bold">نقش دسترسی</th>
              </tr>
            </thead>
            <tbody>
              {staffUsers.map((member) => (
                <tr key={member.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">
                    <span className="block font-bold">{member.name}</span>
                    <span className="mt-1 block text-[var(--muted)]">{member.email}</span>
                  </td>
                  <td className="px-4 py-3">{member.role === "customer" ? "مشتری" : member.role === "support" ? "پشتیبانی" : "مدیر اجرایی"}</td>
                  <td className="px-4 py-3">{member.adminRoleName ?? "بدون نقش"}</td>
                </tr>
              ))}
              {staffUsers.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-[var(--muted)]">حسابی برای نمایش وجود ندارد.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function PermissionChecklist({
  selected = [],
}: {
  selected?: string[];
}) {
  return (
    <fieldset className="rounded-2xl border border-[var(--border)] p-4">
      <legend className="px-2 text-xs font-black">مجوزهای نقش</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {AUTH_PERMISSIONS.map((permission) => (
          <label key={permission} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs transition hover:bg-[var(--background)]">
            <input
              type="checkbox"
              name="permissions"
              value={permission}
              defaultChecked={selected.includes(permission)}
              className="size-4 shrink-0 accent-[var(--primary)]"
            />
            <span>{AUTH_PERMISSION_LABELS[permission]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
