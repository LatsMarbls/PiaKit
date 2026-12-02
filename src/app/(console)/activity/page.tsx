import { auditActionLabel, listAuditEvents } from "@/access-control/audit";
import { getDb } from "@/db";
import { ConsoleShell } from "@/components/starter/console-shell";
import { ActivityLogTable } from "@/components/starter/activity-log-table";
import { PageTitle } from "@/components/starter/ui";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function ActivityPage() {
  const events = await listAuditEvents(getDb(), { limit: 100 });

  return (
    <ConsoleShell
      variant="status"
      active="activity"
      breadcrumbs={[{ label: "Workspace" }, { label: "Activity Logs" }]}
    >
      <PageTitle
        size={22}
        title="Activity Logs"
        subtitle="Every action taken in the console, in reverse chronological order."
      />

      <ActivityLogTable
        rows={events.map((event) => ({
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
        }))}
        emptyText="No activity recorded yet. Role and admin changes will appear here."
      />
    </ConsoleShell>
  );
}
