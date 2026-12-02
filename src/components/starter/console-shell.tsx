"use client";

import * as React from "react";
import Link from "next/link";

import {
  ChevronRight,
  History,
  KeySquare,
  PanelLeft,
  Shield,
  UserCog,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AccountPopover } from "@/components/starter/account-popover";
import { BrandMark } from "@/components/starter/brand-mark";
import {
  ConsoleSearchButton,
  ConsoleSearchProvider,
} from "@/components/starter/console-search";
import { NotificationsMenu } from "@/components/starter/notifications-menu";
import { usePrincipal } from "@/access-control/principal-context";
import type { PrincipalUser } from "@/types/principal";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

type ConsoleShellProps = {
  children: React.ReactNode;
  breadcrumbs: Crumb[];
  variant?: "status" | "account";
  active?: "admins" | "roles" | "permissions" | "activity" | "settings";
  location?: "profile" | "preferences";
};

const navGroups = [
  {
    label: "Access control",
    items: [
      { label: "Admin", href: "/admins", icon: Shield },
      { label: "Roles", href: "/roles", icon: UserCog },
      { label: "Permissions", href: "/permissions", icon: KeySquare },
    ],
  },
  {
    label: "Workspace",
    items: [{ label: "Activity Logs", href: "/activity", icon: History }],
  },
];

function isActive(activeKey: string | undefined, href: string) {
  return activeKey === href.slice(1);
}

function SidebarBody({
  variant,
  activeKey,
  user,
  onNavigate,
}: {
  variant: "status" | "account";
  activeKey?: string;
  user?: PrincipalUser;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-card">
      {variant === "account" ? (
        <>
          <div className="flex h-12 items-center gap-2 px-2.5">
            <BrandMark size={24} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[15px] font-medium">LatsMarbls</span>
            </span>
          </div>
          <div className="px-2.5 pb-1">
            <ConsoleSearchButton variant="sidebar" />
          </div>
        </>
      ) : (
        <div className="flex h-14 items-center gap-2.5 px-4">
          <BrandMark size={28} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[15px] font-medium">LatsMarbls</span>
          </span>
        </div>
      )}

      <nav
        className={cn(
          "min-h-0 flex-1 overflow-y-auto px-2.5",
          variant === "account" ? "py-1.5" : "py-2"
        )}
      >
        <div className="space-y-0.5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="flex h-[26px] items-center px-2.5 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = isActive(activeKey, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-[7px] px-2.5 text-[12px] transition-colors",
                      active
                        ? "bg-brand-soft font-medium text-brand"
                        : "text-neutral-600 hover:bg-muted hover:text-foreground dark:text-neutral-300"
                    )}
                  >
                    <item.icon className="size-[15px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </nav>

      {variant === "account" && user ? (
        <div className="border-t border-border p-2">
          <AccountPopover user={user} variant="sidebar" />
        </div>
      ) : null}
    </div>
  );
}

export function ConsoleShell({
  children,
  breadcrumbs,
  variant = "status",
  active,
  location,
}: ConsoleShellProps) {
  const principal = usePrincipal();
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <ConsoleSearchProvider>
      <div className="flex min-h-dvh bg-background">
        <aside className="hidden w-[248px] shrink-0 border-r border-border lg:block">
          <div className="sticky top-0 h-dvh">
            <SidebarBody variant={variant} activeKey={active} user={principal} />
          </div>
        </aside>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[280px] p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarBody
              variant={variant}
              activeKey={active}
              user={principal}
              onNavigate={() => setMenuOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-[60px] shrink-0 items-center gap-2.5 border-b border-border bg-card px-5">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted lg:hidden"
            >
              <PanelLeft className="size-4" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="hidden min-w-0 items-center gap-1.5 text-[13px] sm:flex"
            >
              {breadcrumbs.map((crumb, index) => {
                const last = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 ? (
                      <ChevronRight className="size-3 shrink-0 text-muted-foreground/70" />
                    ) : null}
                    {crumb.href && !last ? (
                      <Link
                        href={crumb.href}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className={last ? "font-medium" : "text-muted-foreground"}>
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <div className="flex-1" />

            <div className="hidden md:block">
              <ConsoleSearchButton />
            </div>

            <NotificationsMenu />

            <span className="mx-0.5 hidden h-6 w-px bg-border sm:block" />

            <AccountPopover location={location} user={principal} />
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full px-6 py-6">
              <div className="space-y-5">{children}</div>
            </div>
          </main>
        </div>
      </div>
    </ConsoleSearchProvider>
  );
}
