import { and, desc, eq, type SQL } from "drizzle-orm";
import type { AppDb } from "@/db";
import { auditLogs, user } from "@/db/schema";

export type AuditEvent = {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  meta: string | null;
  createdAt: Date;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
};

export async function listAuditEvents(
  db: AppDb,
  options: { limit?: number; targetType?: string; actorId?: string } = {}
): Promise<AuditEvent[]> {
  const filters: SQL[] = [];
  if (options.targetType) filters.push(eq(auditLogs.targetType, options.targetType));
  if (options.actorId) filters.push(eq(auditLogs.actorId, options.actorId));

  const rows = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      targetType: auditLogs.targetType,
      targetId: auditLogs.targetId,
      meta: auditLogs.meta,
      createdAt: auditLogs.createdAt,
      actorId: auditLogs.actorId,
      actorName: user.name,
      actorEmail: user.email,
    })
    .from(auditLogs)
    .leftJoin(user, eq(auditLogs.actorId, user.id))
    .where(filters.length ? (filters.length === 1 ? filters[0] : and(...filters)) : undefined)
    .orderBy(desc(auditLogs.createdAt))
    .limit(options.limit ?? 50);

  return rows;
}

export function auditActionLabel(action: string) {
  const labels: Record<string, string> = {
    "role.create": "Created a role",
    "role.update": "Updated a role",
    "role.delete": "Deleted a role",
    "role.assign": "Assigned a role",
    "admin.invite": "Invited an admin",
    "admin.reset": "Sent a password reset",
    "admin.archive": "Archived an admin",
    "admin.restore": "Restored an admin",
    "admin.preferences": "Updated preferences",
  };
  return labels[action] ?? action.replaceAll(".", " ");
}
