import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { roles, user } from "@/db/schema";
import { AdminEditForm } from "./admin-edit-form";

export const dynamic = "force-dynamic";

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [admin] = await getDb()
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      image: user.image,
      createdAt: user.createdAt,
      roleName: roles.name,
    })
    .from(user)
    .leftJoin(roles, eq(user.roleId, roles.id))
    .where(eq(user.id, id))
    .limit(1);

  if (!admin) notFound();

  return (
    <AdminEditForm
      admin={{
        id: admin.id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone ?? null,
        image: admin.image ?? null,
        roleName: admin.roleName ?? "No role",
        createdLabel: admin.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      }}
    />
  );
}
