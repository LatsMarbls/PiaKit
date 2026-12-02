import { getPrincipal } from "@/access-control/principal";
import { allPermissionKeys } from "@/access-control/catalog";
import {
  permissionsForRoleIds,
  rolesWithCounts,
} from "@/access-control/service";
import { getDb } from "@/db";
import { RolesView, type RoleListItem } from "./roles-view";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  const db = getDb();
  const [principal, rows] = await Promise.all([
    getPrincipal(),
    rolesWithCounts(db),
  ]);
  const grants = await permissionsForRoleIds(
    db,
    rows.map((role) => role.id)
  );

  const roles: RoleListItem[] = rows.map((role) => {
    const count = role.isLocked
      ? allPermissionKeys.length
      : (grants.get(role.id)?.length ?? 0);
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: `${count} of ${allPermissionKeys.length}`,
      members: `${role.members} ${role.members === 1 ? "member" : "members"}`,
      isLocked: role.isLocked,
      isSuperAdmin: role.key === "super_admin",
    };
  });

  return (
    <RolesView
      roles={roles}
      actorRoleName={principal?.roleName ?? "a member"}
      canManage={principal?.isSuperAdmin ?? false}
    />
  );
}
