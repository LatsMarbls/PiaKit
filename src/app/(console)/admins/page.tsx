import { count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { roles, session, user } from "@/db/schema";
import type { AdminRow } from "@/modules/starter/data";
import AdminsView from "./admins-view";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AdminsPage() {
  const db = getDb();

  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: roles.name,
      mfa: user.twoFactorEnabled,
      createdAt: user.createdAt,
      lastActive: sql<number | null>`max(${session.updatedAt})`,
      sessions: count(session.id),
    })
    .from(user)
    .leftJoin(roles, eq(user.roleId, roles.id))
    .leftJoin(session, eq(session.userId, user.id))
    .groupBy(user.id)
    .orderBy(user.createdAt);

  const roleOptions = await db
    .select({ id: roles.id, name: roles.name })
    .from(roles)
    .orderBy(roles.name);

  const admins: AdminRow[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    initials: initials(row.name),
    role: row.role ?? "No role",
    status: "active",
    mfa: Boolean(row.mfa),
    lastActive: Number(row.sessions) > 0 ? "Active now" : "Never",
  }));

  return (
    <AdminsView
      admins={admins}
      roles={roleOptions}
      counts={{
        all: admins.length,
        active: admins.length,
        invited: 0,
        suspended: 0,
      }}
    />
  );
}
