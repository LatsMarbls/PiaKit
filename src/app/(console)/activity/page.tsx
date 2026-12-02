import { ConsoleShell } from "@/components/starter/console-shell";
import { PageTitle, Panel, StarterAvatar } from "@/components/starter/ui";
import { activityEvents } from "@/modules/starter/data";

export default function ActivityPage() {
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
          <span className="w-[140px]">When</span>
          <span className="w-[260px]">Actor</span>
          <span className="flex-1">Event</span>
          <span className="w-[180px]">Reference</span>
        </div>
        {activityEvents.map((event) => (
          <div
            key={event.id}
            className="flex h-[34px] items-center gap-3 border-b border-border-subtle px-4 text-[12px] last:border-0"
          >
            <span className="w-[140px] text-muted-foreground">{event.when}</span>
            <span className="flex w-[260px] items-center gap-1.5">
              <StarterAvatar initials={event.initials} size={18} />
              {event.actor}
            </span>
            <span className="flex-1">{event.event}</span>
            <span className="w-[180px] text-muted-foreground">{event.reference}</span>
          </div>
        ))}
      </Panel>
    </ConsoleShell>
  );
}
