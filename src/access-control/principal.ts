import { cache } from "react";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/db";
import { roles, rolePermissions } from "@/db/schema";
import { SUPER_ADMIN_ROLE_KEY } from "./roles";
import { allPermissionKeys, type PermissionKey } from "./catalog";

export type Principal = {
  adminId: string;
  name: string;
  email: string;
  roleId: string | null;
  roleKey: string | null;
  roleName: string | null;
  isSuperAdmin: boolean;
  permissions: Set<PermissionKey>;
};

export const getPrincipal = cache(async (): Promise<Principal | null> => {
  const auth = getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const db = getDb();
  const admin = session.user;
  if (!admin.roleId) {
    return {
      adminId: admin.id,
      name: admin.name,
      email: admin.email,
      roleId: null,
      roleKey: null,
      roleName: null,
      isSuperAdmin: false,
      permissions: new Set(),
    };
  }

  const role = await db.query.roles.findFirst({
    where: eq(roles.id, admin.roleId),
  });
  if (!role) {
    return {
      adminId: admin.id,
      name: admin.name,
      email: admin.email,
      roleId: admin.roleId,
      roleKey: null,
      roleName: null,
      isSuperAdmin: false,
      permissions: new Set(),
    };
  }

  const isSuperAdmin = role.key === SUPER_ADMIN_ROLE_KEY || role.isLocked;
  if (isSuperAdmin) {
    return {
      adminId: admin.id,
      name: admin.name,
      email: admin.email,
      roleId: role.id,
      roleKey: role.key,
      roleName: role.name,
      isSuperAdmin: true,
      permissions: new Set(allPermissionKeys),
    };
  }

  const rows = await db
    .select({ key: rolePermissions.permissionKey })
    .from(rolePermissions)
    .where(eq(rolePermissions.roleId, role.id));

  return {
    adminId: admin.id,
    name: admin.name,
    email: admin.email,
    roleId: role.id,
    roleKey: role.key,
    roleName: role.name,
    isSuperAdmin: false,
    permissions: new Set(rows.map((row) => row.key as PermissionKey)),
  };
});
