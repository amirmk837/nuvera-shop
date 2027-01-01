import test from "node:test";
import assert from "node:assert/strict";

import {
  getDefaultRolePermissions,
  hasAdminPanelPermission,
  hasAssignedPermission,
  hasPermission,
} from "../src/features/auth/permissions";

test("customers are restricted to their own account and support requests", () => {
  assert.equal(hasPermission("customer", "profile.read.self"), true);
  assert.equal(hasPermission("customer", "orders.read.self"), true);
  assert.equal(hasPermission("customer", "support.create"), true);
  assert.equal(hasPermission("customer", "users.manage_roles"), false);
  assert.equal(hasPermission("customer", "payments.reconcile"), false);
  assert.equal(hasPermission("customer", "products.create"), false);
  assert.equal(hasPermission("customer", "categories.manage"), false);
});

test("system support defaults preserve the existing support access set", () => {
  const permissions = getDefaultRolePermissions("support");
  assert.equal(permissions.includes("orders.read"), true);
  assert.equal(permissions.includes("support.reply"), true);
  assert.equal(permissions.includes("payments.reconcile"), false);
  assert.equal(permissions.includes("users.manage_roles"), false);
});

test("system manager defaults preserve store operations without role administration", () => {
  const permissions = getDefaultRolePermissions("manager");
  assert.equal(permissions.includes("products.update"), true);
  assert.equal(permissions.includes("categories.manage"), true);
  assert.equal(permissions.includes("payments.reconcile"), true);
  assert.equal(permissions.includes("settings.manage"), true);
  assert.equal(permissions.includes("users.manage_roles"), false);
});

test("administrators always bypass custom role assignments", () => {
  assert.equal(hasPermission("admin", "users.manage_roles"), true);
  assert.equal(hasAssignedPermission("admin", "users.manage_roles", null), true);
  assert.equal(hasPermission("admin", "payments.reconcile"), true);
  assert.equal(hasPermission("admin", "products.delete"), true);
});

test("custom staff roles receive only active database grants", () => {
  const activeAssignment = {
    isActive: true,
    permissionCodes: ["support.reply", "orders.read"],
  };
  assert.equal(
    hasAssignedPermission("support", "support.reply", activeAssignment),
    true,
  );
  assert.equal(
    hasAssignedPermission("support", "payments.reconcile", activeAssignment),
    false,
  );
  assert.equal(
    hasAssignedPermission("manager", "settings.manage", {
      isActive: false,
      permissionCodes: ["settings.manage"],
    }),
    false,
  );
  assert.equal(hasAssignedPermission("manager", "products.read", null), false);
});

test("unknown and customer roles fail closed for staff permissions", () => {
  assert.equal(hasAssignedPermission("owner", "settings.manage", null), false);
  assert.equal(hasAssignedPermission("customer", "users.read", null), false);
  assert.equal(hasPermission(null, "orders.read"), false);
  assert.equal(hasPermission(undefined, "users.read"), false);
});


test("admin panel access requires at least one management permission", () => {
  assert.equal(
    hasAdminPanelPermission("support", {
      isActive: true,
      permissionCodes: ["profile.read.self", "orders.read.self", "support.create"],
    }),
    false,
  );
  assert.equal(
    hasAdminPanelPermission("support", {
      isActive: true,
      permissionCodes: ["support.reply"],
    }),
    true,
  );
  assert.equal(
    hasAdminPanelPermission("manager", {
      isActive: false,
      permissionCodes: ["products.read"],
    }),
    false,
  );
  assert.equal(hasAdminPanelPermission("customer", null), false);
  assert.equal(hasAdminPanelPermission("owner", null), false);
  assert.equal(hasAdminPanelPermission("admin", null), true);
});
