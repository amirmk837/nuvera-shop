"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isAuthPermission } from "@/features/auth/permissions";
import { requirePermission } from "@/lib/authorization";
import { appendAdminAuditLog } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import {
  adminRole,
  adminRolePermission,
  adminAuditLog,
  user,
  type UserRole,
} from "@/lib/db/auth-schema";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readPermissions(formData: FormData): string[] | null {
  const values = formData.getAll("permissions");
  const submitted = values.filter((value): value is string => typeof value === "string");
  if (submitted.some((value) => !isAuthPermission(value))) return null;
  return [...new Set(submitted)];
}

function roleRedirect(result: string): never {
  revalidatePath("/admin/roles");
  revalidatePath("/admin");
  redirect("/admin/roles?" + result);
}

function errorCode(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

export async function createAdminRoleAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("users.manage_roles");
  const key = readString(formData, "key").toLowerCase();
  const name = readString(formData, "name");
  const description = readString(formData, "description");
  const permissions = readPermissions(formData);

  if (!/^[a-z][a-z0-9_-]{2,39}$/.test(key) || name.length < 2 || name.length > 80) {
    roleRedirect("error=validation");
  }
  if (description.length > 300 || !permissions || permissions.length === 0) {
    roleRedirect("error=validation");
  }

  const roleId = randomUUID();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(adminRole).values({
        id: roleId,
        key,
        name,
        description: description || null,
        isSystem: false,
        isActive: true,
      });

      await tx.insert(adminRolePermission).values(
        permissions.map((permissionCode) => ({
          id: randomUUID(),
          roleId,
          permissionCode,
        })),
      );

      await appendAdminAuditLog(
        (values) => tx.insert(adminAuditLog).values(values),
        {
          actorUserId: actor.id,
          action: "admin.roles.created",
          resourceType: "admin_role",
          resourceId: roleId,
          afterData: { key, name, description: description || null, permissions },
        },
      );
    });
  } catch (error) {
    roleRedirect(errorCode(error) === "23505" ? "error=duplicate" : "error=save");
  }

  roleRedirect("created=1");
}

export async function updateAdminRoleAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("users.manage_roles");
  const roleId = readString(formData, "roleId");
  const name = readString(formData, "name");
  const description = readString(formData, "description");
  const isActive = formData.get("isActive") === "on";
  const permissions = readPermissions(formData);

  if (!roleId || roleId.length > 100 || name.length < 2 || name.length > 80) {
    roleRedirect("error=validation");
  }
  if (description.length > 300 || !permissions) {
    roleRedirect("error=validation");
  }

  let result: "updated" | "missing" = "missing";
  try {
    result = await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(adminRole)
        .where(eq(adminRole.id, roleId))
        .limit(1);
      if (!current) return "missing" as const;

      const currentPermissions = await tx
        .select({ permissionCode: adminRolePermission.permissionCode })
        .from(adminRolePermission)
        .where(eq(adminRolePermission.roleId, roleId));

      await tx
        .update(adminRole)
        .set({
          name,
          description: description || null,
          isActive: current.isSystem ? true : isActive,
          updatedAt: new Date(),
        })
        .where(eq(adminRole.id, roleId));

      await tx
        .delete(adminRolePermission)
        .where(eq(adminRolePermission.roleId, roleId));

      if (permissions.length > 0) {
        await tx.insert(adminRolePermission).values(
          permissions.map((permissionCode) => ({
            id: randomUUID(),
            roleId,
            permissionCode,
          })),
        );
      }

      await appendAdminAuditLog(
        (values) => tx.insert(adminAuditLog).values(values),
        {
          actorUserId: actor.id,
          action: "admin.roles.updated",
          resourceType: "admin_role",
          resourceId: roleId,
          beforeData: {
            key: current.key,
            name: current.name,
            isActive: current.isActive,
            permissions: currentPermissions.map((item) => item.permissionCode),
          },
          afterData: {
            key: current.key,
            name,
            isActive: current.isSystem ? true : isActive,
            permissions,
          },
        },
      );

      return "updated" as const;
    });
  } catch (error) {
    roleRedirect(errorCode(error) === "23505" ? "error=duplicate" : "error=save");
  }

  roleRedirect(result === "updated" ? "updated=1" : "error=missing");
}

export async function deleteAdminRoleAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("users.manage_roles");
  const roleId = readString(formData, "roleId");

  if (!roleId || roleId.length > 100) roleRedirect("error=validation");

  const result = await db.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(adminRole)
      .where(eq(adminRole.id, roleId))
      .limit(1);
    if (!current) return "missing" as const;
    if (current.isSystem) return "system" as const;

    const [assignedUser] = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.adminRoleId, roleId))
      .limit(1);
    if (assignedUser) return "assigned" as const;

    await tx.delete(adminRole).where(eq(adminRole.id, roleId));
    await appendAdminAuditLog(
      (values) => tx.insert(adminAuditLog).values(values),
      {
        actorUserId: actor.id,
        action: "admin.roles.deleted",
        resourceType: "admin_role",
        resourceId: roleId,
        beforeData: { key: current.key, name: current.name },
      },
    );
    return "deleted" as const;
  });

  roleRedirect(result === "deleted" ? "deleted=1" : "error=" + result);
}

export async function assignUserAdminRoleAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("users.manage_roles");
  const email = readString(formData, "email").toLowerCase();
  const nextRoleValue = readString(formData, "staffRole");
  const roleId = readString(formData, "adminRoleId");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    roleRedirect("error=email");
  }
  if (
    nextRoleValue !== "customer" &&
    nextRoleValue !== "support" &&
    nextRoleValue !== "manager"
  ) {
    roleRedirect("error=validation");
  }

  const nextRole = nextRoleValue as UserRole;
  const result = await db.transaction(async (tx) => {
    const [target] = await tx
      .select()
      .from(user)
      .where(eq(user.email, email))
      .limit(1);
    if (!target) return "user_missing" as const;
    if (target.role === "admin") return "root_admin" as const;

    let nextAdminRoleId: string | null = null;
    if (nextRole !== "customer") {
      if (!roleId || roleId.length > 100) return "role_required" as const;
      const [selectedRole] = await tx
        .select({ id: adminRole.id, isActive: adminRole.isActive })
        .from(adminRole)
        .where(eq(adminRole.id, roleId))
        .limit(1);
      if (!selectedRole || !selectedRole.isActive) return "role_unavailable" as const;
      nextAdminRoleId = selectedRole.id;
    }

    await tx
      .update(user)
      .set({
        role: nextRole,
        adminRoleId: nextAdminRoleId,
        updatedAt: new Date(),
      })
      .where(eq(user.id, target.id));

    await appendAdminAuditLog(
      (values) => tx.insert(adminAuditLog).values(values),
      {
        actorUserId: actor.id,
        action: "admin.users.role_updated",
        resourceType: "user",
        resourceId: target.id,
        beforeData: {
          role: target.role,
          adminRoleId: target.adminRoleId,
        },
        afterData: {
          role: nextRole,
          adminRoleId: nextAdminRoleId,
        },
      },
    );

    return "updated" as const;
  });

  roleRedirect(result === "updated" ? "assigned=1" : "error=" + result);
}
