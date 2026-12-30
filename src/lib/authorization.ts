import "server-only";

import { notFound } from "next/navigation";

import { hasPermission, type AuthPermission } from "@/features/auth/permissions";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/auth-session";

export async function requirePermission(permission: AuthPermission) {
  const user = await requireUser();

  if (!hasPermission(user.role, permission)) {
    notFound();
  }

  return user;
}

export async function authorizeRequest(
  request: Request,
  permission: AuthPermission
) {
  const session = await auth.api.getSession({
    headers: request.headers
  });

  if (!session) {
    return {
      user: null,
      response: Response.json({ error: "UNAUTHORIZED" }, { status: 401 })
    };
  }

  if (!hasPermission(session.user.role, permission)) {
    return {
      user: null,
      response: Response.json({ error: "FORBIDDEN" }, { status: 403 })
    };
  }

  return {
    user: session.user,
    response: null
  };
}
