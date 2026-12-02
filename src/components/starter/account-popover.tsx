"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import {
  Check,
  ChevronsUpDown,
  Loader2,
  LogOut,
  Palette,
  User,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StarterAvatar } from "@/components/starter/ui";
import { authClient } from "@/lib/auth-client";
import type { PrincipalUser } from "@/access-control/principal-context";
import { cn } from "@/lib/utils";

export function AccountPopover({
  location,
  user,
  variant = "topbar",
}: {
  location?: "profile" | "preferences";
  user: PrincipalUser;
  variant?: "topbar" | "sidebar";
}) {
  const router = useRouter();
  const onProfile = location === "profile";
  const onPreferences = location === "preferences";
  const [signingOut, setSigningOut] = React.useState(false);

  async function logout() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 rounded-lg px-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30",
            variant === "topbar" && "h-[38px]",
            variant === "sidebar" && "h-[42px] w-full px-2"
          )}
        >
          <StarterAvatar initials={user.initials} size={30} />
          <span className="hidden min-w-0 text-left leading-tight sm:block">
            <span className="block truncate text-[13px] font-medium">{user.name}</span>
            <span className="block truncate text-[12px] text-muted-foreground">
              {user.email}
            </span>
          </span>
          <ChevronsUpDown className="hidden size-3 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[252px] p-1.5">
        <div className="flex items-center gap-2 p-1.5">
          <StarterAvatar initials={user.initials} size={28} />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium">{user.name}</p>
            <p className="truncate text-[12px] text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={() => router.push("/profile")}
          className="h-[30px] gap-2 px-2 text-[12px]"
        >
          <User className="size-3.5" />
          Profile
          {onProfile ? <Check className="ml-auto size-3" /> : null}
        </DropdownMenuItem>

        <DropdownMenuItem
          onSelect={() => router.push("/settings")}
          className="h-[30px] gap-2 px-2 text-[12px]"
        >
          <Palette className="size-3.5" />
          Preferences
          {onPreferences ? (
            <Check className="ml-auto size-3" />
          ) : (
            <span className="ml-auto text-[10px] text-muted-foreground">Theme</span>
          )}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="h-[30px] gap-2 px-2 text-[12px]"
          onSelect={() => void logout()}
          disabled={signingOut}
        >
          {signingOut ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <LogOut className="size-3.5" />
          )}
          {signingOut ? "Signing out…" : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
