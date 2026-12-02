"use client";

import * as React from "react";
import { ArrowDownUp, ChevronDown, LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type SortOption = { value: string; label: string };

type ToolbarProps = {
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
  filters?: {
    count?: number;
    onClick: () => void;
    onReset?: () => void;
  };
  sort?: {
    value: string;
    options: SortOption[];
    onChange: (value: string) => void;
  };
  view?: {
    value: "list" | "grid";
    onChange: (value: "list" | "grid") => void;
  };
  children?: React.ReactNode;
  className?: string;
};

export function Toolbar({
  search,
  filters,
  sort,
  view,
  children,
  className,
}: ToolbarProps) {
  const currentSort = sort?.options.find((option) => option.value === sort.value);

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {search ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            placeholder={search.placeholder ?? "Search…"}
            className="h-[30px] w-60 rounded-md border border-border bg-background pr-2.5 pl-8 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
          />
        </div>
      ) : null}

      {filters ? (
        <Button variant="outline" size="sm" onClick={filters.onClick} className="h-[30px] gap-1.5">
          <SlidersHorizontal className="size-3" />
          Filters
          {filters.count ? (
            <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground">
              {filters.count}
            </span>
          ) : null}
        </Button>
      ) : null}

      {sort ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-[30px] gap-1.5">
              <ArrowDownUp className="size-3" />
              Sort: {currentSort?.label ?? "Default"}
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuLabel className="text-[10px] tracking-wide text-muted-foreground uppercase">
              Sort by
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort.value} onValueChange={sort.onChange}>
              {sort.options.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[10px] text-muted-foreground">
              Sorted ascending unless noted
            </DropdownMenuLabel>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      <div className="flex-1" />
      {children}

      {view ? (
        <div className="flex h-7 items-center rounded-md border border-border p-0.5">
          {(
            [
              { value: "list", icon: List, label: "List view" },
              { value: "grid", icon: LayoutGrid, label: "Grid view" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-label={option.label}
              aria-pressed={view.value === option.value}
              onClick={() => view.onChange(option.value)}
              className={cn(
                "flex size-6 items-center justify-center rounded-[5px] transition-colors",
                view.value === option.value
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <option.icon className="size-3" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
