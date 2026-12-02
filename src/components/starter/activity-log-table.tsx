import { Panel, StarterAvatar } from "@/components/starter/ui";
import type { ActivityLogRow } from "@/types/activity";

export function ActivityLogTable({
  rows,
  emptyText = "No activity recorded yet.",
}: {
  rows: ActivityLogRow[];
  emptyText?: string;
}) {
  return (
    <Panel className="overflow-hidden table-reveal">
      <div className="flex h-8 items-center gap-3 border-b border-border bg-neutral-50 px-4 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
        <span className="w-[150px] shrink-0">Module</span>
        <span className="w-[260px] shrink-0">Actor</span>
        <span className="flex-1">Event</span>
        <span className="w-[180px] shrink-0">Created</span>
      </div>
      {rows.length === 0 ? (
        <p className="px-4 py-6 text-[12px] text-muted-foreground">{emptyText}</p>
      ) : (
        rows.map((event) => (
          <div
            key={event.id}
            className="flex h-[34px] items-center gap-3 border-b border-border-subtle px-4 text-[12px] last:border-0"
          >
            <span className="w-[150px] shrink-0 truncate capitalize text-muted-foreground">
              {event.module}
            </span>
            <span className="flex w-[260px] shrink-0 items-center gap-1.5 truncate">
              <StarterAvatar initials={event.initials} size={18} />
              {event.actor}
            </span>
            <span className="min-w-0 flex-1 truncate">{event.event}</span>
            <span className="w-[180px] shrink-0 truncate text-muted-foreground">
              {event.created}
            </span>
          </div>
        ))
      )}
    </Panel>
  );
}
