"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Notification = {
  id: string;
  title: string;
  actor: string;
  when: string;
};

export function NotificationsMenu() {
  const [items, setItems] = React.useState<Notification[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/notifications");
      if (!response.ok) throw new Error("Unable to load notifications.");
      const data = (await response.json()) as { items: Notification[] };
      setItems(data.items);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu onOpenChange={(open) => open && void load()}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
        >
          <Bell className="size-[15px]" />
          <span className="absolute top-1.5 right-1.5 size-[7px] rounded-full bg-destructive ring-2 ring-card" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[320px] p-1.5">
        <DropdownMenuLabel className="text-[11px] text-muted-foreground">
          Recent activity
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {loading ? (
          <p className="px-2 py-3 text-[11px] text-muted-foreground">Loading…</p>
        ) : error ? (
          <p className="px-2 py-3 text-[11px] text-destructive">{error}</p>
        ) : items.length === 0 ? (
          <p className="px-2 py-3 text-[11px] text-muted-foreground">No notifications yet.</p>
        ) : (
          items.map((item) => (
            <DropdownMenuItem key={item.id} asChild>
              <Link href="/activity" className="flex-col items-start gap-0.5 py-2">
                <span className="text-[12px] font-medium">{item.title}</span>
                <span className="text-[10px] text-muted-foreground">
                  {item.actor} · {item.when}
                </span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/activity" className="justify-center text-[11px] font-medium">
            View all activity
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
