import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required for PostgreSQL integration tests.");

const sql = postgres(databaseUrl, { max: 1, prepare: false, connect_timeout: 10 });

after(async () => {
  await sql.end();
});

test("migration seeds the legacy support and manager permission sets", async () => {
  const roles = await sql.unsafe(
    "SELECT id, role_key, is_active FROM admin_role WHERE role_key IN ('support', 'manager') ORDER BY role_key",
  );

  assert.equal(roles.length, 2);
  assert.equal(roles.every((role) => role.is_active), true);

  const support = roles.find((role) => role.role_key === "support");
  const manager = roles.find((role) => role.role_key === "manager");
  assert.ok(support);
  assert.ok(manager);

  const supportPermissions = await sql.unsafe(
    "SELECT permission_code FROM admin_role_permission WHERE role_id = $1",
    [support.id],
  );
  const managerPermissions = await sql.unsafe(
    "SELECT permission_code FROM admin_role_permission WHERE role_id = $1",
    [manager.id],
  );

  const supportCodes = supportPermissions.map((row) => row.permission_code);
  const managerCodes = managerPermissions.map((row) => row.permission_code);
  assert.ok(supportCodes.includes("support.reply"));
  assert.ok(supportCodes.includes("orders.read"));
  assert.equal(supportCodes.includes("payments.reconcile"), false);
  assert.ok(managerCodes.includes("products.update"));
  assert.ok(managerCodes.includes("payments.reconcile"));
  assert.equal(managerCodes.includes("users.manage_roles"), false);
});

test("custom role grants are database-backed, revocable and protected by assignment FK", async () => {
  const rollback = new Error("ROLLBACK_INTEGRATION_TEST");
  const roleId = randomUUID();
  const userId = randomUUID();
  const email = userId + "@integration.example.test";
  const roleKey = "ci_" + userId.replaceAll("-", "");

  await assert.rejects(
    sql.begin(async (tx) => {
      await tx.unsafe(
        "INSERT INTO admin_role (id, role_key, name, description, is_system, is_active) VALUES ($1, $2, $3, $4, false, true)",
        [roleId, roleKey, "Integration role", "Temporary test role"],
      );
      await tx.unsafe(
        "INSERT INTO admin_role_permission (id, role_id, permission_code) VALUES ($1, $2, $3), ($4, $2, $5)",
        [randomUUID(), roleId, "orders.read", randomUUID(), "support.reply"],
      );
      await tx.unsafe(
        'INSERT INTO "user" (id, name, email, role, admin_role_id) VALUES ($1, $2, $3, $4, $5)',
        [userId, "Integration user", email, "support", roleId],
      );

      const allowed = await tx.unsafe(
        "SELECT arp.permission_code FROM \"user\" AS u INNER JOIN admin_role AS ar ON ar.id = u.admin_role_id INNER JOIN admin_role_permission AS arp ON arp.role_id = ar.id WHERE u.id = $1 AND u.role = 'support' AND ar.is_active = true AND arp.permission_code = 'support.reply'",
        [userId],
      );
      assert.equal(allowed.length, 1);

      const denied = await tx.unsafe(
        "SELECT arp.permission_code FROM \"user\" AS u INNER JOIN admin_role AS ar ON ar.id = u.admin_role_id INNER JOIN admin_role_permission AS arp ON arp.role_id = ar.id WHERE u.id = $1 AND ar.is_active = true AND arp.permission_code = 'payments.reconcile'",
        [userId],
      );
      assert.equal(denied.length, 0);

      await tx.unsafe("UPDATE admin_role SET is_active = false WHERE id = $1", [roleId]);
      const revoked = await tx.unsafe(
        "SELECT arp.permission_code FROM \"user\" AS u INNER JOIN admin_role AS ar ON ar.id = u.admin_role_id INNER JOIN admin_role_permission AS arp ON arp.role_id = ar.id WHERE u.id = $1 AND ar.is_active = true AND arp.permission_code = 'support.reply'",
        [userId],
      );
      assert.equal(revoked.length, 0);

      await tx.unsafe(
        "INSERT INTO admin_audit_log (id, actor_user_id, action, resource_type, resource_id, after_data) VALUES ($1, $2, $3, $4, $5, $6::jsonb)",
        [randomUUID(), userId, "integration.role.tested", "admin_role", roleId, JSON.stringify({ permission: "support.reply" })],
      );
      const audit = await tx.unsafe(
        "SELECT action, after_data FROM admin_audit_log WHERE actor_user_id = $1 AND resource_id = $2",
        [userId, roleId],
      );
      assert.equal(audit.length, 1);
      assert.equal(audit[0].action, "integration.role.tested");

      await tx.unsafe("SAVEPOINT role_delete_attempt");
      let foreignKeyCode: string | undefined;
      try {
        await tx.unsafe("DELETE FROM admin_role WHERE id = $1", [roleId]);
      } catch (error) {
        foreignKeyCode = (error as { code?: string }).code;
        await tx.unsafe("ROLLBACK TO SAVEPOINT role_delete_attempt");
      }
      assert.equal(foreignKeyCode, "23503");

      throw rollback;
    }),
    (error) => error === rollback,
  );

  const persisted = await sql.unsafe(
    'SELECT (SELECT count(*)::int FROM "user" WHERE id = $1) AS users, (SELECT count(*)::int FROM admin_role WHERE id = $2) AS roles, (SELECT count(*)::int FROM admin_audit_log WHERE actor_user_id = $1) AS audit',
    [userId, roleId],
  );
  assert.equal(persisted[0].users, 0);
  assert.equal(persisted[0].roles, 0);
  assert.equal(persisted[0].audit, 0);
});

test("database enforces exactly one active customer address", async () => {
  const rollback = new Error("ROLLBACK_ADDRESS_TEST");
  const userId = randomUUID();
  const email = userId + "@address.example.test";
  const address = {
    recipient: "Test Recipient",
    phone: "09123456789",
    province: "تهران",
    city: "تهران",
    line: "خیابان نمونه، پلاک ۱",
    postal: "1234567890",
  };

  await assert.rejects(
    sql.begin(async (tx) => {
      await tx.unsafe(
        'INSERT INTO "user" (id, name, email, role) VALUES ($1, $2, $3, $4)',
        [userId, "Address test user", email, "customer"],
      );

      const insertAddress = () =>
        tx.unsafe(
          "INSERT INTO customer_address (id, user_id, recipient_name, phone_number, province, city, address_line, postal_code) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
          [randomUUID(), userId, address.recipient, address.phone, address.province, address.city, address.line, address.postal],
        );

      await insertAddress();
      await tx.unsafe("SAVEPOINT second_active_address");
      let constraintCode: string | undefined;
      try {
        await insertAddress();
      } catch (error) {
        constraintCode = (error as { code?: string }).code;
        await tx.unsafe("ROLLBACK TO SAVEPOINT second_active_address");
      }
      assert.equal(constraintCode, "23505");

      await tx.unsafe(
        "UPDATE customer_address SET is_active = false, is_default = false WHERE user_id = $1",
        [userId],
      );
      await insertAddress();
      const activeAddresses = await tx.unsafe(
        "SELECT id FROM customer_address WHERE user_id = $1 AND is_active = true",
        [userId],
      );
      assert.equal(activeAddresses.length, 1);

      throw rollback;
    }),
    (error) => error === rollback,
  );
});
