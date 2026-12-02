"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Check,
  ChevronsUpDown,
  Laptop,
  LogOut,
  Moon,
  Palette,
  Sun,
  User,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { authClient } from "@/lib/auth-client";

type UserSummary = {
  name: string;
  email: string;
  initials: string;
};

type AccountMenuProps = {
  user: UserSummary;
  variant?: "topbar" | "sidebar" | "rail";
  className?: string;
};

export function AccountMenu({ user, variant = "topbar", className }: AccountMenuProps) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const router = useRouter();

  async function logout() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          variant === "topbar" && "h-8 pl-0.5 pr-1 hover:bg-muted",
          variant === "sidebar" &&
            "w-full justify-start p-1.5 hover:bg-muted data-[state=open]:bg-muted",
          variant === "rail" && "size-9 justify-center p-0 hover:bg-muted",
          className
        )}
      >
        <Avatar className="size-6">
          <AvatarFallback className="bg-neutral-900 text-[10px] font-medium text-white dark:bg-neutral-100 dark:text-neutral-900">
            {user.initials}
          </AvatarFallback>
        </Avatar>
        {variant === "sidebar" ? (
          <>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-xs font-medium">{user.name}</span>
              <span className="block truncate text-[10px] text-muted-foreground">
                {user.email}
              </span>
            </span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </>
        ) : variant === "rail" ? null : (
          <ChevronsUpDown className="size-3.5 text-muted-foreground" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 p-1.5">
        <DropdownMenuLabel className="flex items-center gap-2.5 p-1.5 font-normal">
          <Avatar className="size-8">
            <AvatarFallback className="bg-neutral-900 text-[11px] font-medium text-white dark:bg-neutral-100 dark:text-neutral-900">
              {user.initials}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              {user.email}
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <User className="size-3.5" />
              Profile
              <Check className="ml-auto size-3.5 opacity-0" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <Palette className="size-3.5" />
              Preferences
              <span className="ml-auto text-[10px] text-muted-foreground">Theme</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={mounted ? theme : undefined} onValueChange={setTheme}>
          <DropdownMenuRadioItem value="light">
            <Sun className="size-3.5" />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon className="size-3.5" />
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Laptop className="size-3.5" />
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
          <LogOut className="size-3.5" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
