import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

type GridCardProps = {
  name: string;
  initials?: string;
  subtitle?: string;
  status?: { label: string; tone: StatusTone };
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  accentTone?: StatusTone;
  className?: string;
  onClick?: () => void;
};

const accentMap: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
  brand: "bg-brand",
  neutral: "bg-border",
  outline: "bg-border",
  successSolid: "bg-success",
};

export function GridCard({
  name,
  initials = name.slice(0, 2).toUpperCase(),
  subtitle,
  status,
  meta,
  actions,
  accentTone = "success",
  className,
  onClick,
}: GridCardProps) {
  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-neutral-300 dark:hover:border-neutral-700",
        className
      )}
    >
      <span className={cn("h-0.5 w-full", accentMap[accentTone] ?? accentMap.neutral)} />
      <button
        type="button"
        onClick={onClick}
        className="flex flex-1 flex-col gap-3 px-3 py-3 text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="size-6">
              <AvatarFallback className="bg-neutral-100 text-[10px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-foreground">{name}</span>
              {subtitle ? (
                <span className="block truncate text-[10px] text-muted-foreground">
                  {subtitle}
                </span>
              ) : null}
            </span>
          </div>
          {status ? <StatusBadge tone={status.tone}>{status.label}</StatusBadge> : null}
        </div>
        {meta ? (
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">{meta}</div>
        ) : null}
      </button>
      {actions ? (
        <div className="flex items-center justify-between border-t border-border-subtle px-3 py-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
