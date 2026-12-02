"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Command } from "lucide-react";
import { navGroups, type NavGroup, type NavItem } from "@/config/nav";
import { useSidebar } from "@/components/patterns/shell/sidebar-context";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AccountMenu } from "@/components/patterns/shell/account-menu";
import { cn } from "@/lib/utils";

type SidebarProps = {
  brand?: { name: string; plan?: string; mark?: React.ReactNode };
  groups?: NavGroup[];
  activeHref?: string;
  user?: { name: string; email: string; initials: string };
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex h-12 shrink-0 items-center gap-2 border-b border-border px-3",
        collapsed && "justify-center px-0"
      )}
    >
      <span className="flex size-7 items-center justify-center rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
        <Command className="size-4" />
      </span>
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-xs font-semibold">LatsMarbls</span>
            <span className="block truncate text-[10px] text-muted-foreground">
              Enterprise
            </span>
          </span>
        </>
      ) : null}
    </div>
  );
}

function NavRow({
  item,
  collapsed,
  pathname,
  depth = 0,
}: {
  item: NavItem;
  collapsed: boolean;
  pathname: string;
  depth?: number;
}) {
  const Icon = item.icon;
  const active = item.href ? isActive(pathname, item.href) : false;
  const hasChildren = Boolean(item.children?.length);
  const childActive = item.children?.some((child) => isActive(pathname, child.href));

  const content = (
    <span
      className={cn(
        "group flex h-8 w-full items-center gap-2 rounded-md px-2 text-xs font-medium transition-colors",
        depth > 0 && "h-7 pl-2",
        active
          ? "bg-muted text-foreground"
          : "text-neutral-600 hover:bg-muted hover:text-foreground dark:text-neutral-300",
        collapsed && "justify-center px-0"
      )}
    >
      {Icon ? <Icon className="size-4 shrink-0" /> : null}
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {typeof item.count === "number" ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-background px-1.5 text-[10px] font-medium text-muted-foreground">
              {item.count}
            </span>
          ) : null}
          {hasChildren ? (
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
          ) : null}
        </>
      ) : null}
    </span>
  );

  if (hasChildren) {
    return (
      <Collapsible defaultOpen={childActive || active}>
        <CollapsibleTrigger className="w-full">{content}</CollapsibleTrigger>
        {!collapsed ? (
          <CollapsibleContent>
            <div className="mt-0.5 ml-4 space-y-0.5 border-l border-border pl-3">
              {item.children!.map((child) => (
                <Link key={child.href} href={child.href} className="block">
                  <span
                    className={cn(
                      "flex h-7 items-center gap-2 rounded-md px-2 text-xs transition-colors",
                      isActive(pathname, child.href)
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{child.label}</span>
                    {typeof child.count === "number" ? (
                      <span className="text-[10px] text-muted-foreground">
                        {child.count}
                      </span>
                    ) : null}
                  </span>
                </Link>
              ))}
            </div>
          </CollapsibleContent>
        ) : null}
      </Collapsible>
    );
  }

  if (!item.href) return content;

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={item.href} aria-label={item.label}>
            {content}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Link href={item.href} className="block">
      {content}
    </Link>
  );
}

function SidebarBody({
  collapsed,
  groups,
  pathname,
  user,
}: {
  collapsed: boolean;
  groups: NavGroup[];
  pathname: string;
  user?: { name: string; email: string; initials: string };
}) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <Brand collapsed={collapsed} />

      <nav
        aria-label="Main"
        className={cn(
          "min-h-0 flex-1 overflow-y-auto",
          collapsed ? "px-2 py-3" : "px-2.5 py-3"
        )}
      >
        <div className={cn("space-y-3", collapsed && "space-y-1")}>
          {groups.map((group, index) => (
            <div key={group.label ?? index} className={cn("space-y-0.5", collapsed && "space-y-1")}>
              {group.label && !collapsed ? (
                <div className="flex h-[27px] items-center px-2 text-[11px] font-medium tracking-wide text-neutral-450">
                  {group.label}
                </div>
              ) : null}
              {group.items.map((item) => (
                <NavRow
                  key={`${item.label}-${item.href ?? index}`}
                  item={item}
                  collapsed={collapsed}
                  pathname={pathname}
                />
              ))}
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-border p-3">
        {user ? (
          collapsed ? (
            <div className="flex justify-center">
              <AccountMenu user={user} variant="rail" />
            </div>
          ) : (
            <AccountMenu user={user} variant="sidebar" />
          )
        ) : null}
      </div>
    </div>
  );
}

export function Sidebar({ groups = navGroups, user }: SidebarProps) {
  const pathname = usePathname();
  const { collapsed, mobileOpen, setMobileOpen } = useSidebar();

  return (
    <>
      <aside
        data-collapsed={collapsed}
        className={cn(
          "hidden h-dvh shrink-0 border-r border-border transition-[width] duration-200 md:block",
          collapsed ? "w-16" : "w-[224px]"
        )}
      >
        <SidebarBody
          collapsed={collapsed}
          groups={groups}
          pathname={pathname}
          user={user}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[300px] p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody
            collapsed={false}
            groups={groups}
            pathname={pathname}
            user={user}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
