import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";

import {
  ADMIN_PANEL_PERMISSIONS,
  hasAdminPanelPermission,
  hasAssignedPermission,
  type AuthPermission,
} from "@/features/auth/permissions";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/auth-session";
import { adminRole, adminRolePermission, user } from "@/lib/db/auth-schema";
import { db } from "@/lib/db";

export async function hasUserPermission(
  userId: string,
  role: string | null | undefined,
  permission: AuthPermission,
): Promise<boolean> {
  if (role === "admin" || role === "customer") {
    return hasAssignedPermission(role, permission, null);
  }

  if (role !== "support" && role !== "manager") {
    return false;
  }

  const [grant] = await db
    .select({
      isActive: adminRole.isActive,
      permissionCode: adminRolePermission.permissionCode,
    })
    .from(user)
    .innerJoin(adminRole, eq(user.adminRoleId, adminRole.id))
    .innerJoin(
      adminRolePermission,
      and(
        eq(adminRolePermission.roleId, adminRole.id),
        eq(adminRolePermission.permissionCode, permission),
      ),
    )
    .where(and(eq(user.id, userId), eq(user.role, role)))
    .limit(1);

  return hasAssignedPermission(
    role,
    permission,
    grant
      ? {
          isActive: grant.isActive,
          permissionCodes: [grant.permissionCode],
        }
      : null,
  );
}

export async function hasAdminPanelAccess(
  userId: string,
  role: string | null | undefined,
): Promise<boolean> {
  if (role === "admin") return true;
  if (role !== "support" && role !== "manager") return false;

  const [grant] = await db
    .select({ permissionCode: adminRolePermission.permissionCode })
    .from(user)
    .innerJoin(adminRole, eq(user.adminRoleId, adminRole.id))
    .innerJoin(
      adminRolePermission,
      and(
        eq(adminRolePermission.roleId, adminRole.id),
        inArray(adminRolePermission.permissionCode, ADMIN_PANEL_PERMISSIONS),
      ),
    )
    .where(
      and(
        eq(user.id, userId),
        eq(user.role, role),
        eq(adminRole.isActive, true),
      ),
    )
    .limit(1);

  return hasAdminPanelPermission(
    role,
    grant
      ? { isActive: true, permissionCodes: [grant.permissionCode] }
      : null,
  );
}

export async function requirePermission(permission: AuthPermission) {
  const currentUser = await requireUser();

  if (!(await hasUserPermission(currentUser.id, currentUser.role, permission))) {
    notFound();
  }

  return currentUser;
}

export async function authorizeRequest(
  request: Request,
  permission: AuthPermission,
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return {
      user: null,
      response: Response.json({ error: "UNAUTHORIZED" }, { status: 401 }),
    };
  }

  const allowed = await hasUserPermission(
    session.user.id,
    session.user.role,
    permission,
  );

  if (!allowed) {
    return {
      user: null,
      response: Response.json({ error: "FORBIDDEN" }, { status: 403 }),
    };
  }

  return {
    user: session.user,
    response: null,
  };
}
