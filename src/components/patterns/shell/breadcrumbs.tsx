"use client";

import Link from "next/link";
import { ChevronRight, House } from "lucide-react";
import { cn } from "@/lib/utils";

export type Crumb = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
  home?: boolean;
  className?: string;
};

export function Breadcrumbs({ items, home = true, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex items-center gap-1.5 text-[13px] leading-none">
        {home ? (
          <li className="flex items-center text-muted-foreground">
            <Link href="/" aria-label="Home" className="hover:text-foreground">
              <House className="size-3.5" />
            </Link>
          </li>
        ) : null}
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {home || index > 0 ? (
                <ChevronRight className="size-3 shrink-0 text-muted-foreground/70" />
              ) : null}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="truncate text-muted-foreground hover:text-foreground"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn(
                    "truncate",
                    last ? "font-medium text-foreground" : "text-muted-foreground"
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
