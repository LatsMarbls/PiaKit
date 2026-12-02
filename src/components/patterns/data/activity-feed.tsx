import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type ActivityItem = {
  id: string;
  actor: string;
  initials?: string;
  action: string;
  time: string;
};

export function ActivityFeed({
  items,
  className,
}: {
  items: ActivityItem[];
  className?: string;
}) {
  return (
    <ol className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-2.5">
          <Avatar className="size-6">
            <AvatarFallback className="bg-neutral-100 text-[9px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-200">
              {item.initials ?? item.actor.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[11px] text-foreground">{item.action}</p>
            <p className="text-[10px] text-muted-foreground">{item.time}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
