"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  KeySquare,
  Search,
  Settings2,
  Shield,
  UserCog,
  UserRound,
} from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { MiniKbd } from "@/components/starter/ui";
import { cn } from "@/lib/utils";

const pages = [
  { label: "Admins", href: "/admins", icon: Shield, group: "Access control" },
  { label: "Roles", href: "/roles", icon: UserCog, group: "Access control" },
  { label: "Permissions", href: "/permissions", icon: KeySquare, group: "Access control" },
  { label: "Activity Logs", href: "/activity", icon: Activity, group: "Workspace" },
  { label: "Profile", href: "/profile", icon: UserRound, group: "Workspace" },
  { label: "Preferences", href: "/settings", icon: Settings2, group: "Settings" },
];

const SearchContext = React.createContext<(() => void) | null>(null);

export function ConsoleSearchProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = React.useCallback(() => setOpen(true), []);

  return (
    <SearchContext.Provider value={openSearch}>
      {children}
      <CommandDialog open={open} onOpenChange={setOpen} title="Search">
        <Command>
          <CommandInput placeholder="Search pages and settings…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {["Access control", "Workspace", "Settings"].map((group) => {
              const items = pages.filter((page) => page.group === group);
              if (!items.length) return null;
              return (
                <CommandGroup key={group} heading={group}>
                  {items.map((page) => {
                    const Icon = page.icon;
                    return (
                      <CommandItem
                        key={page.href}
                        value={`${page.label} ${page.href}`}
                        onSelect={() => {
                          setOpen(false);
                          router.push(page.href);
                        }}
                      >
                        <Icon className="size-4" />
                        <span>{page.label}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {page.href}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </CommandDialog>
    </SearchContext.Provider>
  );
}

export function ConsoleSearchButton({
  variant = "topbar",
}: {
  variant?: "topbar" | "sidebar";
}) {
  const open = React.useContext(SearchContext);
  if (!open) return null;

  return (
    <button
      type="button"
      onClick={open}
      className={cn(
        "flex items-center gap-2 rounded-[7px] bg-muted text-left text-muted-foreground transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
        variant === "topbar" && "h-8 w-[200px] px-2.5 text-[13px]",
        variant === "sidebar" && "h-7 w-full px-2.5 text-[12px]"
      )}
    >
      <Search className="size-3 shrink-0" />
      <span className="flex-1 truncate">Search</span>
      {variant === "topbar" ? <MiniKbd>⌘K</MiniKbd> : <MiniKbd>⌘K</MiniKbd>}
    </button>
  );
}
