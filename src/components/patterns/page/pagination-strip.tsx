"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

type PaginationStripProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
  label?: string;
};

function range(page: number, pageCount: number) {
  const pages: (number | "ellipsis")[] = [];
  const push = (value: number | "ellipsis") => {
    if (pages[pages.length - 1] !== value) pages.push(value);
  };
  const start = Math.max(1, page - 1);
  const end = Math.min(pageCount, page + 1);
  if (start > 1) {
    push(1);
    if (start > 2) push("ellipsis");
  }
  for (let value = start; value <= end; value += 1) push(value);
  if (end < pageCount) {
    if (end < pageCount - 1) push("ellipsis");
    push(pageCount);
  }
  return pages;
}

export function PaginationStrip({
  page,
  pageSize,
  total,
  onPageChange,
  className,
  label,
}: PaginationStripProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2", className)}>
      <p className="text-[11px] text-muted-foreground">
        {label ?? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()}`}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="size-3" />
        </button>
        {range(page, pageCount).map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="flex size-7 items-center justify-center text-muted-foreground"
            >
              <MoreHorizontal className="size-3" />
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                "tabular flex size-7 items-center justify-center rounded-md text-[11px] font-medium transition-colors",
                item === page
                  ? "border border-border bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item}
            </button>
          )
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="size-3" />
        </button>
      </div>
    </div>
  );
}
