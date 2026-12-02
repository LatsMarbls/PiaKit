import { getDb } from "@/db";
import { permissionsForRoleIds, rolesWithCounts } from "./service";
import { catalogEntries, type PermissionKey } from "./catalog";
import type { PermissionRole } from "@/modules/starter/data";

const roleCode: Record<string, PermissionRole> = {
  super_admin: "sa",
  admin: "ad",
  support: "su",
  viewer: "vw",
};

export type PermissionRow = {
  key: PermissionKey;
  module: string;
  label: string;
  description: string;
  granted: PermissionRole[];
};

export type RoleColumn = {
  code: PermissionRole;
  key: string;
  name: string;
  members: number;
  permissionCount: number;
};

export async function getPermissionData() {
  const db = getDb();
  const roles = await rolesWithCounts(db);
  const grants = await permissionsForRoleIds(
    db,
    roles.map((role) => role.id)
  );

  const columns: RoleColumn[] = roles
    .filter((role) => roleCode[role.key])
    .map((role) => {
      const granted = role.isLocked
        ? catalogEntries.map((entry) => entry.key)
        : (grants.get(role.id) ?? []);
      return {
        code: roleCode[role.key],
        key: role.key,
        name: role.name,
        members: role.members,
        permissionCount: granted.length,
      };
    })
    .sort((a, b) => {
      const order = ["sa", "ad", "su", "vw"];
      return order.indexOf(a.code) - order.indexOf(b.code);
    });

  const rows: PermissionRow[] = catalogEntries.map((entry) => ({
    key: entry.key,
    module: entry.module,
    label: entry.label,
    description: entry.description,
    granted: columns
      .filter((column) => {
        const role = roles.find((item) => item.key === column.key);
        if (!role) return false;
        if (role.isLocked) return true;
        return (grants.get(role.id) ?? []).includes(entry.key);
      })
      .map((column) => column.code),
  }));

  return { rows, columns };
}
