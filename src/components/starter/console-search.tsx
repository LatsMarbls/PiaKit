"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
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
import { commands } from "@/config/commands";
import { cn } from "@/lib/utils";

const SearchContext = React.createContext<(() => void) | null>(null);

export function ConsoleSearchProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "p") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = React.useCallback(() => setOpen(true), []);
  const groups = [...new Set(commands.map((command) => command.group))];

  return (
    <SearchContext.Provider value={openSearch}>
      {children}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        className="top-[18%] w-[620px] max-w-[calc(100vw-2rem)] duration-200 sm:max-w-[620px]"
        overlayClassName="bg-black/30 backdrop-blur-[3px] duration-200"
      >
        <Command className="rounded-xl">
          <CommandInput placeholder="Search commands, pages and settings…" />
          <CommandList className="max-h-[420px]">
            <CommandEmpty>No commands found.</CommandEmpty>
            {groups.map((group) => (
              <CommandGroup key={group} heading={group}>
                {commands
                  .filter((command) => command.group === group)
                  .map((command) => {
                    const Icon = command.icon;
                    return (
                      <CommandItem
                        key={command.id}
                        value={`${command.label} ${command.group} ${command.keywords ?? ""}`}
                        onSelect={() => {
                          setOpen(false);
                          router.push(command.href);
                        }}
                        className="flex h-10 items-center gap-2.5 px-2.5"
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                          {command.label}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {command.group}
                        </span>
                      </CommandItem>
                    );
                  })}
              </CommandGroup>
            ))}
          </CommandList>
          <div className="flex h-8 items-center justify-between border-t border-border px-3 text-[10px] text-muted-foreground">
            <span>Type to filter commands</span>
            <span className="flex items-center gap-1">
              <MiniKbd>⌘P</MiniKbd>
              <span>or</span>
              <MiniKbd>Ctrl P</MiniKbd>
            </span>
          </div>
        </Command>
      </CommandDialog>
    </SearchContext.Provider>
  );
}

export function ConsoleSearchButton({ variant = "topbar" }: { variant?: "topbar" | "sidebar" }) {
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
      <MiniKbd>⌘P</MiniKbd>
    </button>
  );
}
