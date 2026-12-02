"use client";

import * as React from "react";
import { Archive } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusTab = {
  value: string;
  label: string;
  count?: number;
  icon?: React.ComponentType<{ className?: string }>;
};

type StatusTabsProps = {
  items: StatusTab[];
  value: string;
  onChange: (value: string) => void;
  trailing?: StatusTab;
  onTrailingClick?: () => void;
  className?: string;
};

export function StatusTabs({
  items,
  value,
  onChange,
  trailing,
  onTrailingClick,
  className,
}: StatusTabsProps) {
  return (
    <div
      className={cn(
        "inline-flex h-7 w-fit items-center gap-0.5 rounded-lg bg-muted p-0.5",
        className
      )}
      role="tablist"
      aria-label="Status"
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium transition-colors",
              active
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span className="tabular text-[10px] text-muted-foreground">
                {item.count.toLocaleString()}
              </span>
            ) : null}
          </button>
        );
      })}

      {trailing ? (
        <>
          <span className="mx-0.5 h-3.5 w-px bg-border" />
          <button
            type="button"
            onClick={onTrailingClick}
            className={cn(
              "inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium transition-colors",
              trailing.value === value
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {trailing.icon ? <trailing.icon className="size-3" /> : <Archive className="size-3" />}
            {trailing.label}
          </button>
        </>
      ) : null}
    </div>
  );
}
