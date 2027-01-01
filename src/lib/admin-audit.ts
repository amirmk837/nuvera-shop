import "server-only";

import { randomUUID } from "node:crypto";

import { adminAuditLog } from "@/lib/db/auth-schema";

export type AdminAuditEvent = {
  actorUserId: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  beforeData?: Record<string, unknown> | null;
  afterData?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
};

type AuditInsert = typeof adminAuditLog.$inferInsert;
type AuditWriter = (values: AuditInsert) => PromiseLike<unknown>;

export async function appendAdminAuditLog(
  write: AuditWriter,
  event: AdminAuditEvent,
): Promise<void> {
  await write({
    id: randomUUID(),
    actorUserId: event.actorUserId,
    action: event.action,
    resourceType: event.resourceType,
    resourceId: event.resourceId ?? null,
    beforeData: event.beforeData ?? null,
    afterData: event.afterData ?? null,
    metadata: event.metadata ?? null,
  });
}
