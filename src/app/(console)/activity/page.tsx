import { auditActionLabel, listAuditEvents } from "@/access-control/audit";
import { getDb } from "@/db";
import { ConsoleShell } from "@/components/starter/console-shell";
import { PageTitle, Panel, StarterAvatar } from "@/components/starter/ui";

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

      <Panel className="overflow-hidden">
        <div className="flex h-8 items-center gap-3 border-b border-border bg-neutral-50 px-4 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
          <span className="w-[150px]">Module</span>
          <span className="w-[260px]">Actor</span>
          <span className="flex-1">Event</span>
          <span className="w-[180px]">Created</span>
        </div>
        {events.length === 0 ? (
          <p className="px-4 py-6 text-[12px] text-muted-foreground">
            No activity recorded yet. Role and admin changes will appear here.
          </p>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="flex h-[34px] items-center gap-3 border-b border-border-subtle px-4 text-[12px] last:border-0"
            >
              <span className="w-[150px] capitalize text-muted-foreground">
                {event.targetType.replaceAll("_", " ")}
              </span>
              <span className="flex w-[260px] items-center gap-1.5">
                <StarterAvatar initials={initials(event.actorName ?? "System")} size={18} />
                {event.actorName ?? "System"}
              </span>
              <span className="flex-1">{auditActionLabel(event.action)}</span>
              <span className="w-[180px] truncate text-muted-foreground">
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
    </ConsoleShell>
  );
}
