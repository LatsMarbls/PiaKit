"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/patterns/data/empty-state";

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: "left" | "center" | "right";
};

type DataTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  selectable?: boolean;
  onSelectionChange?: (ids: string[]) => void;
  rowActions?: (row: T) => React.ReactNode;
  loading?: boolean;
  empty?: {
    title: string;
    description?: string;
    action?: React.ReactNode;
  };
  density?: "default" | "compact";
  className?: string;
};

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

export function DataTable<T>({
  data,
  columns,
  getRowId,
  selectable = false,
  onSelectionChange,
  rowActions,
  loading = false,
  empty,
  density = "default",
  className,
}: DataTableProps<T>) {
  const [selected, setSelected] = React.useState<string[]>([]);

  const update = (ids: string[]) => {
    setSelected(ids);
    onSelectionChange?.(ids);
  };

  const allIds = data.map(getRowId);
  const allSelected = allIds.length > 0 && selected.length === allIds.length;
  const someSelected = selected.length > 0 && !allSelected;

  const toggleAll = (checked: boolean | "indeterminate") => {
    update(checked ? allIds : []);
  };

  const toggleRow = (id: string, checked: boolean | "indeterminate") => {
    update(
      checked === true ? [...selected, id] : selected.filter((value) => value !== id)
    );
  };

  const rowPadding = density === "compact" ? "h-9" : "h-12";

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card table-reveal", className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-neutral-50 dark:bg-neutral-900/60">
              {selectable ? (
                <th className="w-9 px-3 py-2">
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allSelected ? true : someSelected ? "indeterminate" : false}
                    onCheckedChange={toggleAll}
                  />
                </th>
              ) : null}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-3.5 py-2 text-[10px] font-medium tracking-wider text-muted-foreground uppercase",
                    alignClass[column.align ?? "left"],
                    column.headerClassName
                  )}
                >
                  {column.header}
                </th>
              ))}
              {rowActions ? <th className="w-24 px-3.5 py-2" /> : null}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="border-b border-border-subtle">
                    {selectable ? (
                      <td className="px-3 py-3">
                        <Skeleton className="size-3.5 rounded" />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td key={column.key} className="px-3.5 py-3">
                        <Skeleton className="h-3 w-24" />
                      </td>
                    ))}
                    {rowActions ? (
                      <td className="px-3.5 py-3">
                        <Skeleton className="ml-auto h-5 w-16" />
                      </td>
                    ) : null}
                  </tr>
                ))
              : data.map((row) => {
                  const id = getRowId(row);
                  const isSelected = selected.includes(id);
                  return (
                    <tr
                      key={id}
                      data-state={isSelected ? "selected" : undefined}
                      className={cn(
                        "border-b border-border-subtle transition-colors last:border-b-0 hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50",
                        isSelected && "bg-muted/60"
                      )}
                    >
                      {selectable ? (
                        <td className="px-3 py-2">
                          <Checkbox
                            aria-label={`Select ${id}`}
                            checked={isSelected}
                            onCheckedChange={(checked) => toggleRow(id, checked)}
                          />
                        </td>
                      ) : null}
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className={cn(
                            rowPadding,
                            "px-3.5 py-2 align-middle text-xs",
                            alignClass[column.align ?? "left"],
                            column.className
                          )}
                        >
                          {column.cell(row)}
                        </td>
                      ))}
                      {rowActions ? (
                        <td className={cn(rowPadding, "px-3.5 py-2")}>
                          <div className="flex items-center justify-end gap-0.5">
                            {rowActions(row)}
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      {!loading && data.length === 0 ? (
        <EmptyState
          title={empty?.title ?? "Nothing here yet"}
          description={empty?.description}
          action={empty?.action}
        />
      ) : null}
    </div>
  );
}
