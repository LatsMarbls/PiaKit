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
import { Kbd } from "@/components/ui/kbd";
import { navGroups, pageMeta } from "@/config/nav";
import { cn } from "@/lib/utils";

type GlobalSearchProps = {
  className?: string;
  compact?: boolean;
};

export function GlobalSearch({ className, compact = false }: GlobalSearchProps) {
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

  const run = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-8 items-center gap-2 rounded-md bg-muted px-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
          compact ? "w-40" : "w-52",
          className
        )}
      >
        <Search className="size-3.5 shrink-0" />
        <span className="flex-1 truncate">Search</span>
        <Kbd>⌘K</Kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} title="Search">
        <Command>
          <CommandInput placeholder="Search pages, people, records…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {navGroups.map((group) => (
              <CommandGroup key={group.label ?? "main"} heading={group.label}>
                {group.items.flatMap((item) => {
                  const entries = item.children
                    ? item.children
                    : item.href
                      ? [{ label: item.label, href: item.href }]
                      : [];
                  return entries.map((entry) => {
                    const Icon = item.icon;
                    return (
                      <CommandItem
                        key={entry.href}
                        value={`${entry.label} ${entry.href}`}
                        onSelect={() => run(entry.href)}
                      >
                        {Icon ? <Icon className="size-4" /> : null}
                        <span>{entry.label}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {pageMeta[entry.href]?.group ?? group.label}
                        </span>
                      </CommandItem>
                    );
                  });
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
