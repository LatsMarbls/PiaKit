import { and, count, eq, gt, isNull, sql } from "drizzle-orm";
import { getPrincipal } from "@/access-control/principal";
import { listAuditEvents } from "@/access-control/audit";
import { getDb } from "@/db";
import { invitations, roles, session, user } from "@/db/schema";
import type { AdminRow } from "@/types/admin";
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

function relativeTime(value: number | Date | null) {
  if (!value) return "Never";
  const date = value instanceof Date ? value : new Date(Number(value));
  if (Number.isNaN(date.getTime())) return "Never";
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "Active now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function AdminsPage() {
  const db = getDb();
  const now = new Date();

  const [rows, pending, roleOptions, principal, activity] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        role: roles.name,
        status: user.status,
        phone: user.phone,
        mfa: user.twoFactorEnabled,
        createdAt: user.createdAt,
        lastActive: sql<number | null>`max(${session.updatedAt})`,
        sessions: count(session.id),
      })
      .from(user)
      .leftJoin(roles, eq(user.roleId, roles.id))
      .leftJoin(session, eq(session.userId, user.id))
      .groupBy(user.id)
      .orderBy(user.createdAt),
    db
      .select({
        id: invitations.id,
        email: invitations.email,
        name: invitations.name,
        role: roles.name,
        createdAt: invitations.createdAt,
      })
      .from(invitations)
      .leftJoin(roles, eq(invitations.roleId, roles.id))
      .where(and(isNull(invitations.acceptedAt), gt(invitations.expiresAt, now)))
      .orderBy(invitations.createdAt),
    db.select({ id: roles.id, name: roles.name }).from(roles).orderBy(roles.name),
    getPrincipal(),
    listAuditEvents(db, { limit: 25 }),
  ]);

  const admins: AdminRow[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    initials: initials(row.name),
    role: row.role ?? "No role",
    roleId: row.roleId,
    status:
      row.status === "archived"
        ? "archived"
        : row.status === "suspended"
          ? "suspended"
          : "active",
    mfa: Boolean(row.mfa),
    lastActive: Number(row.sessions) > 0 ? relativeTime(row.lastActive) : "Never",
    phone: row.phone,
    createdAt: row.createdAt.getTime(),
  }));

  for (const invite of pending) {
    admins.push({
      id: `invite:${invite.id}`,
      name: invite.name?.trim() || invite.email.split("@")[0],
      email: invite.email,
      initials: initials(invite.name?.trim() || invite.email),
      role: invite.role ?? "No role",
      status: "invited",
      mfa: false,
      lastActive: `Invite sent ${invite.createdAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}`,
      pendingInviteId: invite.id,
      createdAt: invite.createdAt.getTime(),
    });
  }

  admins.sort((a, b) => a.name.localeCompare(b.name));

  const counts = {
    all: admins.length,
    active: admins.filter((admin) => admin.status === "active").length,
    invited: admins.filter((admin) => admin.status === "invited").length,
    suspended: admins.filter((admin) => admin.status === "suspended").length,
    archived: admins.filter((admin) => admin.status === "archived").length,
  };

  const actor = principal;
  const activityRows = activity.map((event) => ({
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
  }));

  return (
    <AdminsView
      admins={admins}
      roles={roleOptions}
      activity={activityRows}
      canManage={{
        invite: Boolean(actor?.permissions.has("members.invite") || actor?.isSuperAdmin),
        reset: Boolean(actor?.permissions.has("members.reset") || actor?.isSuperAdmin),
        archive: Boolean(actor?.permissions.has("members.archive") || actor?.isSuperAdmin),
        assign: Boolean(actor?.permissions.has("roles.assign") || actor?.isSuperAdmin),
      }}
      counts={counts}
    />
  );
}
