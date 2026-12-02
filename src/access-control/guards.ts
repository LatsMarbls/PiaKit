import { eq, ne, and, count } from "drizzle-orm";
import type { AppDb } from "@/db";
import { roles, user } from "@/db/schema";
import { SUPER_ADMIN_ROLE_KEY } from "./roles";

export class AccessControlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AccessControlError";
  }
}

export type RoleRecord = typeof roles.$inferSelect;

export function assertRoleEditable(role: RoleRecord) {
  if (role.isLocked || role.isSystem) {
    throw new AccessControlError(
      `${role.name} is a built-in role and cannot be edited or deleted.`
    );
  }
}

export async function assertNotLastSuperAdmin(db: AppDb, adminId: string) {
  const superAdminRole = await db.query.roles.findFirst({
    where: eq(roles.key, SUPER_ADMIN_ROLE_KEY),
  });
  if (!superAdminRole) return;

  const [target] = await db
    .select({ id: user.id })
    .from(user)
    .where(and(eq(user.id, adminId), eq(user.roleId, superAdminRole.id)))
    .limit(1);
  if (!target) return;

  const [row] = await db
    .select({ total: count() })
    .from(user)
    .where(and(eq(user.roleId, superAdminRole.id), ne(user.id, adminId)));

  if (Number(row?.total ?? 0) < 1) {
    throw new AccessControlError("At least one Super Admin must remain.");
  }
}
