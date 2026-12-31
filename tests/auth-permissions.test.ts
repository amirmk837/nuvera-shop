import test from "node:test";
import assert from "node:assert/strict";

import { hasPermission } from "../src/features/auth/permissions";

test("customers are restricted to their own account and support requests", () => {
  assert.equal(hasPermission("customer", "profile.read.self"), true);
  assert.equal(hasPermission("customer", "orders.read.self"), true);
  assert.equal(hasPermission("customer", "support.create"), true);
  assert.equal(hasPermission("customer", "users.manage_roles"), false);
  assert.equal(hasPermission("customer", "payments.reconcile"), false);
  assert.equal(hasPermission("customer", "products.create"), false);
  assert.equal(hasPermission("customer", "categories.manage"), false);
});

test("support can handle customer service but cannot manage money, roles or catalog", () => {
  assert.equal(hasPermission("support", "orders.read"), true);
  assert.equal(hasPermission("support", "orders.update"), true);
  assert.equal(hasPermission("support", "support.reply"), true);
  assert.equal(hasPermission("support", "payments.reconcile"), false);
  assert.equal(hasPermission("support", "users.manage_roles"), false);
  assert.equal(hasPermission("support", "products.update"), false);
  assert.equal(hasPermission("support", "categories.manage"), false);
});

test("managers can manage store operations without role administration", () => {
  assert.equal(hasPermission("manager", "products.update"), true);
  assert.equal(hasPermission("manager", "categories.manage"), true);
  assert.equal(hasPermission("manager", "payments.reconcile"), true);
  assert.equal(hasPermission("manager", "settings.manage"), true);
  assert.equal(hasPermission("manager", "users.manage_roles"), false);
});

test("administrators have all declared permissions", () => {
  assert.equal(hasPermission("admin", "users.manage_roles"), true);
  assert.equal(hasPermission("admin", "payments.reconcile"), true);
  assert.equal(hasPermission("admin", "products.delete"), true);
  assert.equal(hasPermission("admin", "categories.manage"), true);
});

test("unknown roles fail closed", () => {
  assert.equal(hasPermission("owner", "settings.manage"), false);
  assert.equal(hasPermission(null, "orders.read"), false);
  assert.equal(hasPermission(undefined, "users.read"), false);
});
