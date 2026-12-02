import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, BadgeCheck, History, KeyRound, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { getPrincipal } from "@/access-control/principal";
import { listAuditEvents } from "@/access-control/audit";
import { getDb } from "@/db";
import { roles, session, user } from "@/db/schema";
import { ConsoleShell } from "@/components/starter/console-shell";
import { PageTitle, Panel, Pill, StarterAvatar } from "@/components/starter/ui";
import { AdminDetailActions } from "./admin-detail-actions";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AdminDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();
  const principal = await getPrincipal();

  const [admin] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      phone: user.phone,
      status: user.status,
      mfa: user.twoFactorEnabled,
      createdAt: user.createdAt,
      roleId: user.roleId,
      roleKey: roles.key,
      roleName: roles.name,
    })
    .from(user)
    .leftJoin(roles, eq(user.roleId, roles.id))
    .where(eq(user.id, id))
    .limit(1);

  if (!admin) notFound();

  const [sessions, audit] = await Promise.all([
    db.select().from(session).where(eq(session.userId, admin.id)),
    listAuditEvents(db, { limit: 100 }),
  ]);

  const lastActive = sessions.length
    ? new Date(Math.max(...sessions.map((item) => item.updatedAt.getTime()))).toLocaleString(
        "en-US",
        { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
      )
    : "Never";
  const activity = audit.filter((event) => event.targetId === admin.id).slice(0, 12);
  const canReset = Boolean(principal?.isSuperAdmin || principal?.permissions.has("members.reset"));
  const canArchive = Boolean(principal?.isSuperAdmin || principal?.permissions.has("members.archive"));

  return (
    <ConsoleShell
      variant="status"
      active="admins"
      breadcrumbs={[
        { label: "Access control" },
        { label: "Admin", href: "/admins" },
        { label: admin.name },
      ]}
    >
      <div className="flex items-center gap-3">
        <Link
          href="/admins"
          className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Back to admins"
        >
          <ArrowLeft className="size-3.5" />
        </Link>
        <PageTitle
          size={22}
          title={admin.name}
          subtitle={`${admin.email} · ${admin.roleName ?? "No role"} · ${lastActive}`}
          actions={
            <AdminDetailActions
              adminId={admin.id}
              status={admin.status}
              canReset={canReset}
              canArchive={canArchive}
            />
          }
        />
      </div>

      <Panel className="p-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium">Profile details</h2>
              <p className="text-[11px] text-muted-foreground">
                Account details as they appear across the console.
              </p>
            </div>
            <Pill tone={admin.status === "active" ? "success" : "neutral"}>
              {admin.status === "active" ? "Active" : admin.status}
            </Pill>
          </div>
          <div className="h-px bg-border" />
          <div className="flex flex-col gap-5 sm:flex-row sm:gap-7">
            <div className="w-[150px] shrink-0 space-y-2">
              <StarterAvatar initials={initials(admin.name)} size={80} image={admin.image} />
              <p className="text-[11px] text-muted-foreground">
                Admin since{" "}
                {admin.createdAt.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { label: "Full name", value: admin.name },
                  { label: "Email address", value: admin.email, verified: true },
                  { label: "Mobile number", value: admin.phone || "Not set" },
                  { label: "Role", value: admin.roleName ?? "No role" },
                  { label: "Two-factor authentication", value: admin.mfa ? "Enabled" : "Not enabled" },
                  { label: "Last active", value: lastActive },
                ].map((field) => (
                  <div key={field.label} className="space-y-1">
                    <p className="text-[11px] font-medium text-muted-foreground">{field.label}</p>
                    <p className="flex items-center gap-1.5 text-[13px] font-medium">
                      {field.value}
                      {field.verified ? <BadgeCheck className="size-3 text-success" /> : null}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="text-[12px] font-medium">Activity</p>
              <p className="text-[11px] text-muted-foreground">Actions recorded for this admin.</p>
            </div>
            <Link href="/activity" className="text-[11px] font-medium text-brand">
              View all
            </Link>
          </div>
          {activity.length === 0 ? (
            <p className="px-4 py-6 text-[12px] text-muted-foreground">No activity recorded yet.</p>
          ) : (
            activity.map((event) => (
              <div
                key={event.id}
                className="flex h-[38px] items-center gap-3 border-b border-border-subtle px-4 text-[12px] last:border-0"
              >
                <History className="size-3 text-muted-foreground" />
                <span className="flex-1">{event.action.replaceAll(".", " ")}</span>
                <span className="text-[10px] text-muted-foreground">
                  {event.createdAt.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))
          )}
        </Panel>

        <div className="space-y-4">
          <Panel className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-muted-foreground" />
              <p className="text-[12px] font-medium">Security</p>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">MFA</span>
                <Pill tone={admin.mfa ? "success" : "neutral"}>
                  {admin.mfa ? "Enabled" : "Off"}
                </Pill>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Active sessions</span>
                <span>{sessions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Role</span>
                <span>{admin.roleName ?? "No role"}</span>
              </div>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <KeyRound className="size-3" />
              Password resets are sent by email.
            </div>
          </Panel>

          <Panel className="space-y-2 p-4">
            <div className="flex items-center gap-2">
              <MonitorSmartphone className="size-3.5 text-muted-foreground" />
              <p className="text-[12px] font-medium">Sessions</p>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {sessions.length
                ? `${sessions.length} active ${sessions.length === 1 ? "session" : "sessions"}.`
                : "No active sessions."}
            </p>
            <Link
              href="/profile"
              className="inline-flex h-7 items-center justify-center rounded-[7px] border border-border bg-card px-2.5 text-[12px] font-medium hover:bg-muted"
            >
              Manage your sessions
            </Link>
          </Panel>
        </div>
      </div>
    </ConsoleShell>
  );
}
