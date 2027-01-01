import type { UserRole } from "@/lib/db/auth-schema";

export const AUTH_PERMISSIONS = [
  "profile.read.self",
  "profile.update.self",
  "orders.read.self",
  "support.create",
  "products.read",
  "products.create",
  "products.update",
  "products.delete",
  "categories.manage",
  "orders.read",
  "orders.update",
  "orders.cancel",
  "users.read",
  "users.update",
  "users.manage_roles",
  "payments.read",
  "payments.reconcile",
  "shipping.manage",
  "reviews.read",
  "reviews.moderate",
  "promotions.manage",
  "support.read",
  "support.reply",
  "settings.manage",
] as const;

export type AuthPermission = (typeof AUTH_PERMISSIONS)[number];

export const ADMIN_PANEL_PERMISSIONS = [
  "products.read",
  "products.create",
  "products.update",
  "products.delete",
  "categories.manage",
  "orders.read",
  "orders.update",
  "orders.cancel",
  "users.read",
  "users.update",
  "users.manage_roles",
  "payments.read",
  "payments.reconcile",
  "shipping.manage",
  "reviews.read",
  "reviews.moderate",
  "promotions.manage",
  "support.read",
  "support.reply",
  "settings.manage",
] as const satisfies readonly AuthPermission[];

const adminPanelPermissionCodes = new Set<string>(ADMIN_PANEL_PERMISSIONS);

export function hasAdminPanelPermission(
  role: UserRole | string | null | undefined,
  assignedRole: {
    isActive: boolean;
    permissionCodes: readonly string[];
  } | null,
): boolean {
  if (role === "admin") return true;
  if (role !== "support" && role !== "manager") return false;

  return Boolean(
    assignedRole?.isActive &&
      assignedRole.permissionCodes.some((permission) =>
        adminPanelPermissionCodes.has(permission),
      ),
  );
}

export const AUTH_PERMISSION_LABELS: Record<AuthPermission, string> = {
  "profile.read.self": "مشاهدهٔ پروفایل خود",
  "profile.update.self": "ویرایش پروفایل خود",
  "orders.read.self": "مشاهدهٔ سفارش‌های خود",
  "support.create": "ثبت درخواست پشتیبانی",
  "products.read": "مشاهدهٔ محصولات",
  "products.create": "ایجاد محصول",
  "products.update": "ویرایش محصول",
  "products.delete": "حذف محصول",
  "categories.manage": "مدیریت دسته‌بندی‌ها",
  "orders.read": "مشاهدهٔ همهٔ سفارش‌ها",
  "orders.update": "ویرایش سفارش‌ها",
  "orders.cancel": "لغو سفارش‌ها",
  "users.read": "مشاهدهٔ کاربران",
  "users.update": "ویرایش کاربران",
  "users.manage_roles": "مدیریت نقش‌ها و دسترسی‌ها",
  "payments.read": "مشاهدهٔ پرداخت‌ها",
  "payments.reconcile": "تطبیق و بررسی پرداخت‌ها",
  "shipping.manage": "مدیریت ارسال",
  "reviews.read": "مشاهدهٔ دیدگاه‌ها",
  "reviews.moderate": "مدیریت و تأیید دیدگاه‌ها",
  "promotions.manage": "مدیریت تخفیف‌ها",
  "support.read": "مشاهدهٔ درخواست‌های پشتیبانی",
  "support.reply": "پاسخ‌گویی به درخواست‌های پشتیبانی",
  "settings.manage": "مدیریت تنظیمات فروشگاه",
};

const rolePermissions: Record<UserRole, ReadonlySet<AuthPermission>> = {
  customer: new Set([
    "profile.read.self",
    "profile.update.self",
    "orders.read.self",
    "support.create",
  ]),
  support: new Set([
    "profile.read.self",
    "profile.update.self",
    "orders.read.self",
    "support.create",
    "orders.read",
    "orders.update",
    "users.read",
    "reviews.read",
    "support.read",
    "support.reply",
  ]),
  manager: new Set([
    "profile.read.self",
    "profile.update.self",
    "orders.read.self",
    "support.create",
    "products.read",
    "products.create",
    "products.update",
    "products.delete",
    "categories.manage",
    "orders.read",
    "orders.update",
    "orders.cancel",
    "users.read",
    "users.update",
    "payments.read",
    "payments.reconcile",
    "shipping.manage",
    "reviews.read",
    "reviews.moderate",
    "promotions.manage",
    "support.read",
    "support.reply",
    "settings.manage",
  ]),
  admin: new Set(AUTH_PERMISSIONS),
};

export function isAuthPermission(value: string): value is AuthPermission {
  return (AUTH_PERMISSIONS as readonly string[]).includes(value);
}

export function getDefaultRolePermissions(role: UserRole): AuthPermission[] {
  return [...rolePermissions[role]];
}

export function hasPermission(
  role: UserRole | string | null | undefined,
  permission: AuthPermission,
): boolean {
  if (!role || !Object.hasOwn(rolePermissions, role)) {
    return false;
  }

  return rolePermissions[role as UserRole].has(permission);
}

export function hasAssignedPermission(
  role: UserRole | string | null | undefined,
  permission: AuthPermission,
  assignedRole: {
    isActive: boolean;
    permissionCodes: readonly string[];
  } | null,
): boolean {
  if (role === "admin") return true;
  if (role === "customer") return hasPermission("customer", permission);
  if (role !== "support" && role !== "manager") return false;

  return Boolean(
    assignedRole?.isActive &&
      assignedRole.permissionCodes.includes(permission),
  );
}
