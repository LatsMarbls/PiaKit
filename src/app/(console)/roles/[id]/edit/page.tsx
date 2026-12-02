import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { roles as rolesTable } from "@/db/schema";
import { permissionsForRole } from "@/access-control/service";
import { getPrincipal } from "@/access-control/principal";
import { RoleEditForm } from "./role-edit-form";

export const dynamic = "force-dynamic";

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

  const [principal, granted] = await Promise.all([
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
      canManage={principal?.isSuperAdmin ?? false}
    />
  );
}
