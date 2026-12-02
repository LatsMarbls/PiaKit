import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { roles as rolesTable, user } from "@/db/schema";
import { permissionsForRole } from "@/access-control/service";
import { getPrincipal } from "@/access-control/principal";
import { RoleEditForm } from "./role-edit-form";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function RoleEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();
  const role =
    (await db.query.roles.findFirst({ where: eq(rolesTable.id, id) })) ??
    (await db.query.roles.findFirst({ where: eq(rolesTable.key, id) }));
  if (!role) notFound();
  if (role.isLocked) notFound();

  const [members, principal, granted] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        mfa: user.twoFactorEnabled,
      })
      .from(user)
      .where(eq(user.roleId, role.id)),
    getPrincipal(),
    permissionsForRole(db, role.id),
  ]);

  return (
    <RoleEditForm
      role={{
        id: role.id,
        name: role.name,
        description: role.description,
        createdLabel: role.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        isLocked: role.isLocked,
      }}
      initialSelected={granted}
      members={members.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        initials: initials(member.name),
        status: "Active" as const,
        mfa: Boolean(member.mfa),
      }))}
      canManage={principal?.isSuperAdmin ?? false}
    />
  );
}
