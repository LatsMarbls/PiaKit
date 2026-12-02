import { getPrincipal } from "@/access-control/principal";
import { listAuditEvents } from "@/access-control/audit";
import { allPermissionKeys } from "@/access-control/catalog";
import {
  permissionsForRoleIds,
  rolesWithCounts,
} from "@/access-control/service";
import { getDb } from "@/db";
import { RolesView } from "./roles-view";
import type { RoleListItem } from "@/types/role";
import type { ActivityLogRow } from "@/types/activity";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function RolesPage() {
  const db = getDb();
  const [principal, rows] = await Promise.all([
    getPrincipal(),
    rolesWithCounts(db),
  ]);
  const [grants, audit] = await Promise.all([
    permissionsForRoleIds(
      db,
      rows.map((role) => role.id)
    ),
    listAuditEvents(db, { targetType: "role", limit: 40 }),
  ]);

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
      canManage={principal?.isSuperAdmin ?? false}
      activity={audit.map<ActivityLogRow>((event) => ({
        id: event.id,
        module: event.targetType.replaceAll("_", " "),
        actor: event.actorName ?? "System",
        initials: initials(event.actorName ?? "System"),
        event: event.action.replaceAll(".", " "),
        created: event.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }))}
    />
  );
}
