"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export type TabItem = {
  value: string;
  label: string;
  count?: number;
  href?: string;
};

type TabBarProps = {
  items: TabItem[];
  value: string;
  onChange?: (value: string) => void;
  className?: string;
  variant?: "underline" | "pill";
};

export function TabBar({
  items,
  value,
  onChange,
  className,
  variant = "underline",
}: TabBarProps) {
  return (
    <div
      role="tablist"
      aria-label="Sections"
      className={cn(
        "no-scrollbar flex items-center gap-6 overflow-x-auto overflow-y-hidden",
        variant === "underline" && "border-b border-border",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        const content = (
          <>
            <span className="whitespace-nowrap">{item.label}</span>
            {typeof item.count === "number" ? (
              <span className="text-[11px] text-muted-foreground">{item.count}</span>
            ) : null}
          </>
        );

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange?.(item.value)}
            className={cn(
              "relative -mb-px inline-flex h-9 shrink-0 items-center gap-1.5 text-xs font-medium transition-colors",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
              variant === "underline" && "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5",
              variant === "underline" &&
                (active ? "after:bg-foreground" : "after:bg-transparent")
            )}
          >
            {item.href ? (
              <Link href={item.href} className="flex items-center gap-1.5">
                {content}
              </Link>
            ) : (
              content
            )}
          </button>
        );
      })}
    </div>
  );
}
