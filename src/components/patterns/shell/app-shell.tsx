"use client";

import * as React from "react";
import { Sidebar } from "@/components/patterns/shell/sidebar";
import { SidebarProvider } from "@/components/patterns/shell/sidebar-context";
import { TopBar } from "@/components/patterns/shell/top-bar";

import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  breadcrumbsSlot?: React.ReactNode;
  layout?: "classic" | "inset";
  height?: "default" | "console";
  className?: string;
};

export function AppShell({
  children,
  breadcrumbsSlot,
  layout = "classic",
  height = "default",
  className,
}: AppShellProps) {
  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {layout === "classic" ? (
        <div className={cn("flex h-dvh overflow-hidden", className)}>
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar breadcrumbsSlot={breadcrumbsSlot} height={height} />
            <main
              id="main-content"
              className="min-h-0 flex-1 overflow-y-auto bg-neutral-50 dark:bg-neutral-950"
            >
              {children}
            </main>
          </div>
        </div>
      ) : (
        <div className={cn("flex h-dvh flex-col overflow-hidden", className)}>
          <TopBar breadcrumbsSlot={breadcrumbsSlot} height={height} />
          <div className="flex min-h-0 flex-1">
            <Sidebar />
            <main
              id="main-content"
              className="min-h-0 flex-1 overflow-y-auto bg-neutral-50 dark:bg-neutral-950"
            >
              {children}
            </main>
          </div>
        </div>
      )}
    </SidebarProvider>
  );
}
