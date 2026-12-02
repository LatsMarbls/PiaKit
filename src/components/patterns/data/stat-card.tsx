import * as React from "react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  className?: string;
};

export function StatCard({ label, value, note, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3",
        className
      )}
    >
      <span className="truncate text-[11px] leading-4 text-muted-foreground">{label}</span>
      <span className="tabular truncate text-[19px] leading-6 font-medium text-foreground">
        {value}
      </span>
      {note ? (
        <span className="truncate text-[11px] leading-4 text-muted-foreground">{note}</span>
      ) : null}
    </div>
  );
}

export function StatStrip({
  items,
  className,
}: {
  items: { label: string; value: React.ReactNode; note?: React.ReactNode }[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 lg:grid-cols-4",
        className
      )}
    >
      {items.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </div>
  );
}
