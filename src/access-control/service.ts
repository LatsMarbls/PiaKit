import { count, eq, inArray, isNull } from "drizzle-orm";
import type { AppDb } from "@/db";
import { auditLogs, rolePermissions, roles, user } from "@/db/schema";
import { allPermissionKeys, type PermissionKey } from "./catalog";
import {
  AccessControlError,
  assertNotLastSuperAdmin,
  assertRoleEditable,
} from "./guards";

type RoleInput = {
  name: string;
  description?: string;
  permissions: PermissionKey[];
};

function validatePermissions(permissions: string[]) {
  const known = new Set<string>(allPermissionKeys);
  const unknown = permissions.filter((permission) => !known.has(permission));
  if (unknown.length) {
    throw new AccessControlError(`Unknown permissions: ${unknown.join(", ")}`);
  }
  return [...new Set(permissions)] as PermissionKey[];
}

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base || "role"}-${crypto.randomUUID().slice(0, 6)}`;
}

async function writeAudit(
  db: AppDb,
  actorId: string,
  action: string,
  targetId: string,
  meta?: unknown
) {
  await db.insert(auditLogs).values({
    id: crypto.randomUUID(),
    actorId,
    action,
    targetType: "role",
    targetId,
    meta: meta ? JSON.stringify(meta) : null,
  });
}

export async function getRole(db: AppDb, roleId: string) {
  const role = await db.query.roles.findFirst({ where: eq(roles.id, roleId) });
  if (!role) throw new AccessControlError("Role not found.");
  return role;
}

export async function createRole(db: AppDb, actorId: string, input: RoleInput) {
  const permissionKeys = validatePermissions(input.permissions);
  const roleId = crypto.randomUUID();

  await db.batch([
    db.insert(roles).values({
      id: roleId,
      key: slugify(input.name),
      name: input.name,
      description: input.description ?? "",
      isSystem: false,
      isLocked: false,
    }),
    ...(permissionKeys.length
      ? [
          db.insert(rolePermissions).values(
            permissionKeys.map((permissionKey) => ({ roleId, permissionKey }))
          ),
        ]
      : []),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId,
      action: "role.create",
      targetType: "role",
      targetId: roleId,
      meta: JSON.stringify({ name: input.name, permissions: permissionKeys }),
    }),
  ]);

  return roleId;
}

export async function updateRole(
  db: AppDb,
  actorId: string,
  roleId: string,
  input: RoleInput
) {
  const role = await getRole(db, roleId);
  assertRoleEditable(role);
  const permissionKeys = validatePermissions(input.permissions);

  const statements = [
    db
      .update(roles)
      .set({ name: input.name, description: input.description ?? "" })
      .where(eq(roles.id, roleId)),
    db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId)),
    ...(permissionKeys.length
      ? [
          db.insert(rolePermissions).values(
            permissionKeys.map((permissionKey) => ({ roleId, permissionKey }))
          ),
        ]
      : []),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId,
      action: "role.update",
      targetType: "role",
      targetId: roleId,
      meta: JSON.stringify({ name: input.name, permissions: permissionKeys }),
    }),
  ];

  await db.batch(statements as unknown as Parameters<typeof db.batch>[0]);
}

export async function archiveRole(db: AppDb, actorId: string, roleId: string) {
  const role = await getRole(db, roleId);
  assertRoleEditable(role);

  const [row] = await db
    .select({ total: count() })
    .from(user)
    .where(eq(user.roleId, roleId));
  const members = Number(row?.total ?? 0);

  await db.batch([
    db.update(roles).set({ archivedAt: new Date() }).where(eq(roles.id, roleId)),
    ...(members > 0
      ? [db.update(user).set({ roleId: null }).where(eq(user.roleId, roleId))]
      : []),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId,
      action: "role.archive",
      targetType: "role",
      targetId: roleId,
      meta: JSON.stringify({ name: role.name, members }),
    }),
  ] as unknown as Parameters<typeof db.batch>[0]);
}

export async function deleteRole(
  db: AppDb,
  actorId: string,
  roleId: string,
  options: { unassignMembers?: boolean } = {}
) {
  const role = await getRole(db, roleId);
  assertRoleEditable(role);

  const [row] = await db
    .select({ total: count() })
    .from(user)
    .where(eq(user.roleId, roleId));
  const members = Number(row?.total ?? 0);

  if (members > 0 && !options.unassignMembers) {
    throw new AccessControlError(
      `This role has ${members} member(s). Reassign them or enable unassignMembers.`
    );
  }

  await db.batch([
    ...(members > 0
      ? [db.update(user).set({ roleId: null }).where(eq(user.roleId, roleId))]
      : []),
    db.delete(roles).where(eq(roles.id, roleId)),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId,
      action: "role.delete",
      targetType: "role",
      targetId: roleId,
      meta: JSON.stringify({ name: role.name, members }),
    }),
  ] as unknown as Parameters<typeof db.batch>[0]);
}

export async function assignRole(
  db: AppDb,
  actorId: string,
  adminId: string,
  roleId: string
) {
  const role = await getRole(db, roleId);
  const [admin] = await db
    .select({ id: user.id, roleId: user.roleId })
    .from(user)
    .where(eq(user.id, adminId))
    .limit(1);

  if (!admin) throw new AccessControlError("Admin not found.");

  if (admin.roleId) {
    const current = await getRole(db, admin.roleId);
    if (current.key === "super_admin" && role.key !== "super_admin") {
      await assertNotLastSuperAdmin(db, adminId);
    }
  }

  await db.batch([
    db.update(user).set({ roleId }).where(eq(user.id, adminId)),
    db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId,
      action: "role.assign",
      targetType: "admin",
      targetId: adminId,
      meta: JSON.stringify({ roleId }),
    }),
  ]);
}

export async function permissionsForRole(db: AppDb, roleId: string) {
  const rows = await db
    .select({ key: rolePermissions.permissionKey })
    .from(rolePermissions)
    .where(eq(rolePermissions.roleId, roleId));
  return rows.map((row) => row.key);
}

export async function rolesWithCounts(db: AppDb) {
  const allRoles = await db.select().from(roles).where(isNull(roles.archivedAt));
  const counts = await db
    .select({ roleId: user.roleId, total: count() })
    .from(user)
    .groupBy(user.roleId);
  const countsById = new Map(counts.map((row) => [row.roleId, Number(row.total)]));
  return allRoles.map((role) => ({
    ...role,
    members: countsById.get(role.id) ?? 0,
  }));
}

export async function permissionsForRoleIds(db: AppDb, roleIds: string[]) {
  if (!roleIds.length) return new Map<string, string[]>();
  const rows = await db
    .select({
      roleId: rolePermissions.roleId,
      permissionKey: rolePermissions.permissionKey,
    })
    .from(rolePermissions)
    .where(inArray(rolePermissions.roleId, roleIds));
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const list = map.get(row.roleId) ?? [];
    list.push(row.permissionKey);
    map.set(row.roleId, list);
  }
  return map;
}

export { writeAudit };
