"use client";

import * as React from "react";
import { Bell, CircleHelp, PanelLeft } from "lucide-react";
import { AccountMenu } from "@/components/patterns/shell/account-menu";

import { GlobalSearch } from "@/components/patterns/shell/global-search";
import { useSidebar } from "@/components/patterns/shell/sidebar-context";
import { appConfig } from "@/config/nav";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

type TopBarProps = {
  breadcrumbsSlot?: React.ReactNode;
  variant?: "app" | "minimal";
  height?: "default" | "console";
  className?: string;
  user?: { name: string; email: string; initials: string };
};

export function TopBar({
  breadcrumbsSlot,
  variant = "app",
  height = "default",
  className,
  user = appConfig.user,
}: TopBarProps) {
  const { toggleCollapsed, setMobileOpen } = useSidebar();

  const onMenu = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileOpen(true);
    } else {
      toggleCollapsed();
    }
  };

  if (variant === "minimal") {
    return (
      <header
        className={cn(
          "flex h-16 shrink-0 items-center gap-6 border-b border-border px-6",
          className
        )}
      >
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
            <span className="size-3.5 rounded-[3px] border border-current" />
          </span>
          <span className="text-sm font-medium">LatsMarbls</span>
        </div>
        <nav className="hidden items-center gap-1 md:flex">
          {["Product", "Docs", "Pricing", "Changelog"].map((item) => (
            <button
              key={item}
              type="button"
              className="h-8 rounded-md px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="flex-1" />
        <button type="button" className="h-8 rounded-md px-2.5 text-xs hover:bg-muted">
          Sign in
        </button>
        <button
          type="button"
          className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground"
        >
          Get started
        </button>
      </header>
    );
  }

  return (
    <header
      className={cn(
        "flex shrink-0 items-center gap-2 border-b border-border bg-background px-4",
        height === "console" ? "h-[60px]" : "h-[52px]",
        className
      )}
    >
      <IconButton
        icon={PanelLeft}
        label="Toggle navigation"
        size="icon-sm"
        onClick={onMenu}
      />
      <span className="hidden h-4 w-px bg-border sm:block" />
      {breadcrumbsSlot}

      <div className="flex-1" />

      <GlobalSearch compact className="hidden lg:flex" />
      <IconButton icon={Bell} label="Notifications" size="icon-sm" badge />
      <IconButton icon={CircleHelp} label="Help" size="icon-sm" className="hidden sm:inline-flex" />
      <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
      <AccountMenu user={user} />
    </header>
  );
}
