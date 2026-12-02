import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { roles as rolesTable, user } from "@/db/schema";
import { allPermissionKeys } from "@/access-control/catalog";
import { permissionsForRole } from "@/access-control/service";
import { listAuditEvents, auditActionLabel } from "@/access-control/audit";
import { RoleShowView } from "./role-show-view";
import type { RoleShowData } from "@/types/role";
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

export default async function RoleShowPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();

  const byId = await db.query.roles.findFirst({ where: eq(rolesTable.id, id) });
  const role =
    byId ??
    (await db.query.roles.findFirst({ where: eq(rolesTable.key, id) }));
  if (!role) notFound();

  const members = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      mfa: user.twoFactorEnabled,
    })
    .from(user)
    .where(eq(user.roleId, role.id));

  const granted = role.isLocked
    ? allPermissionKeys
    : await permissionsForRole(db, role.id);

  const audit = await listAuditEvents(db, { targetType: "role", limit: 100 });
  const activity: ActivityLogRow[] = audit
    .filter((event) => event.targetId === role.id)
    .map((event) => ({
      id: event.id,
      module: event.targetType.replaceAll("_", " "),
      actor: event.actorName ?? "System",
      initials: initials(event.actorName ?? "System"),
      event: auditActionLabel(event.action),
      created: event.createdAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));

  const data: RoleShowData = {
    id: role.id,
    name: role.name,
    description: role.description,
    permissionCount: granted.length,
    totalPermissions: allPermissionKeys.length,
    isLocked: role.isLocked,
    createdLabel: role.createdAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };

  return (
    <RoleShowView
      role={data}
      members={members.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        initials: initials(member.name),
        status: "Active" as const,
        mfa: Boolean(member.mfa),
      }))}
      granted={granted}
      activity={activity}
    />
  );
}
