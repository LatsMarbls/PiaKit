import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

type RecordHeaderProps = {
  name: string;
  initials?: string;
  status?: { label: string; tone: StatusTone };
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  avatarClassName?: string;
  className?: string;
};

export function RecordHeader({
  name,
  initials = name.slice(0, 2).toUpperCase(),
  status,
  subtitle,
  actions,
  avatarClassName,
  className,
}: RecordHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-4", className)}>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className={cn("size-11", avatarClassName)}>
          <AvatarFallback className="bg-neutral-100 text-[13px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-[22px] leading-7 font-medium tracking-tight">{name}</h1>
            {status ? <StatusBadge tone={status.tone}>{status.label}</StatusBadge> : null}
          </div>
          {subtitle ? (
            <div className="truncate text-[13px] leading-5 text-muted-foreground">{subtitle}</div>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
