import type { UserRole } from "@/lib/db/auth-schema";

export type AuthPermission =
  | "profile.read.self"
  | "profile.update.self"
  | "orders.read.self"
  | "support.create"
  | "products.read"
  | "products.create"
  | "products.update"
  | "products.delete"
  | "categories.manage"
  | "orders.read"
  | "orders.update"
  | "orders.cancel"
  | "users.read"
  | "users.update"
  | "users.manage_roles"
  | "payments.read"
  | "payments.reconcile"
  | "shipping.manage"
  | "reviews.read"
  | "reviews.moderate"
  | "promotions.manage"
  | "support.read"
  | "support.reply"
  | "settings.manage";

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
  admin: new Set([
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
  ]),
};

export function hasPermission(
  role: UserRole | string | null | undefined,
  permission: AuthPermission,
): boolean {
  if (!role || !Object.hasOwn(rolePermissions, role)) {
    return false;
  }

  return rolePermissions[role as UserRole].has(permission);
}
