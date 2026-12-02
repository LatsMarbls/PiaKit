import * as React from "react";
import { cn } from "@/lib/utils";

type PanelProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  flush?: boolean;
  tone?: "default" | "inset";
};

export function Panel({
  title,
  description,
  action,
  footer,
  children,
  className,
  bodyClassName,
  flush = false,
  tone = "default",
}: PanelProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border",
        tone === "default" ? "bg-card" : "bg-neutral-50 dark:bg-neutral-900",
        className
      )}
    >
      {title || description || action ? (
        <header className="flex items-start justify-between gap-4 px-5 py-4">
          <div className="min-w-0 space-y-0.5">
            {title ? (
              <h2 className="text-[13px] leading-5 font-medium text-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-[11px] leading-4 text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      <div className={cn(!flush && "px-5", !flush && footer && "pb-4", bodyClassName)}>
        {children}
      </div>
      {footer ? (
        <div className="border-t border-border-subtle px-5 py-3 text-[11px] text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
