import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { History, KeyRound, Lock, Pencil, ShieldCheck } from "lucide-react";
import { getPrincipal } from "@/access-control/principal";
import { listAuditEvents, auditActionLabel } from "@/access-control/audit";
import { getDb } from "@/db";
import { roles, session, user } from "@/db/schema";
import { ConsoleShell } from "@/components/starter/console-shell";
import { StarterAvatar } from "@/components/starter/ui";
import { RecordHeader } from "@/components/patterns/data/record-header";
import { StatStrip } from "@/components/patterns/data/stat-card";
import { Panel } from "@/components/patterns/data/panel";
import { DetailSplit } from "@/components/patterns/templates/detail-template";
import { AdminDetailActions } from "./admin-detail-actions";
import { AdminDetailTabs } from "./admin-detail-tabs";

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
      phone: user.phone,
      status: user.status,
      mfa: user.twoFactorEnabled,
      createdAt: user.createdAt,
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
  const activity = audit.filter((event) => event.targetId === admin.id).slice(0, 5);
  const canReset = Boolean(principal?.isSuperAdmin || principal?.permissions.has("members.reset"));
  const canArchive = Boolean(principal?.isSuperAdmin || principal?.permissions.has("members.archive"));

  const details = [
    { label: "Full name", value: admin.name },
    { label: "Email", value: admin.email },
    { label: "Role", value: admin.roleName ?? "No role" },
    { label: "Mobile", value: admin.phone || "Not set" },
    {
      label: "Member since",
      value: admin.createdAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    },
  ];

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
      <RecordHeader
        name={admin.name}
        initials={initials(admin.name)}
        status={{
          label: admin.status === "active" ? "Active" : admin.status,
          tone: admin.status === "active" ? "success" : "neutral",
        }}
        subtitle={`${admin.email} · ${admin.roleName ?? "No role"} · Member since ${admin.createdAt.toLocaleDateString(
          "en-US",
          { month: "short", day: "numeric", year: "numeric" }
        )}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href={`/admins/${admin.id}/edit`}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5 text-[12px] font-medium hover:bg-muted"
            >
              <Pencil className="size-3" />
              Edit admin
            </Link>
            <AdminDetailActions
              adminId={admin.id}
              status={admin.status}
              canReset={canReset}
              canArchive={canArchive}
            />
          </div>
        }
      />

      <AdminDetailTabs
        information={
          <>
            <StatStrip
              items={[
                { label: "Role", value: admin.roleName ?? "No role", note: "Assigned at account creation" },
                { label: "MFA", value: admin.mfa ? (
                  <span className="inline-flex items-center gap-1">
                    Enabled
                    <Lock className="size-3 text-success" />
                  </span>
                ) : "Off", note: "Authenticator app" },
                {
                  label: "Sessions",
                  value: sessions.length,
                  note: sessions.length === 1 ? "1 active session" : `${sessions.length} active sessions`,
                },
                { label: "Last active", value: lastActive, note: "Most recent session" },
              ]}
            />

            <DetailSplit
              aside={
                <>
                  <Panel title="Recent activity">
                    {activity.length === 0 ? (
                      <p className="py-4 text-xs text-muted-foreground">No activity recorded yet.</p>
                    ) : (
                      <div className="divide-y divide-border-subtle">
                        {activity.map((event) => (
                          <div key={event.id} className="flex items-start gap-2.5 py-2.5">
                            <StarterAvatar
                              initials={initials(event.actorName ?? "System")}
                              size={22}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
                                {event.targetType.replaceAll("_", " ")}
                              </p>
                              <p className="truncate text-[11px] text-foreground">
                                {auditActionLabel(event.action)}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {event.actorName ?? "System"}
                              </p>
                            </div>
                            <span className="shrink-0 text-right text-[9px] leading-4 text-muted-foreground">
                              {event.createdAt.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                              <br />
                              {event.createdAt.toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Panel>
                  <Panel title="Security" description="Authentication state for this admin.">
                    <div className="divide-y divide-border-subtle text-xs">
                      <div className="flex items-center justify-between py-2.5">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <ShieldCheck className="size-3.5" />
                          Two-factor authentication
                        </span>
                        <span>{admin.mfa ? "Enabled" : "Not enabled"}</span>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <KeyRound className="size-3.5" />
                          Password resets
                        </span>
                        <span>By email</span>
                      </div>
                    </div>
                  </Panel>
                </>
              }
            >
              <Panel title="Details">
                <dl className="divide-y divide-border-subtle">
                  {details.map((field) => (
                    <div key={field.label} className="flex items-center justify-between gap-4 py-2">
                      <dt className="text-[11px] text-muted-foreground">{field.label}</dt>
                      <dd className="truncate text-xs text-foreground">{field.value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            </DetailSplit>
          </>
        }
        activity={
          <Panel title="Activity Log" description="Actions recorded for this admin.">
            {audit.filter((event) => event.targetId === admin.id).length === 0 ? (
              <p className="py-6 text-xs text-muted-foreground">No activity recorded yet.</p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {audit
                  .filter((event) => event.targetId === admin.id)
                  .map((event) => (
                    <div key={event.id} className="flex items-center gap-3 py-2.5 text-xs">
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
                  ))}
              </div>
            )}
          </Panel>
        }
      />
    </ConsoleShell>
  );
}
