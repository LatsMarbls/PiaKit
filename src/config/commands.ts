import type { CommandDefinition } from "@/types/command";
import {
  Activity,
  KeySquare,
  Settings2,
  Shield,
  UserCog,
  UserRound,
} from "lucide-react";

export const commands: CommandDefinition[] = [
  {
    id: "admins",
    label: "Admins",
    group: "Access control",
    icon: Shield,
    href: "/admins",
    keywords: "members people users",
  },
  {
    id: "roles",
    label: "Roles",
    group: "Access control",
    icon: UserCog,
    href: "/roles",
    keywords: "permissions access",
  },
  {
    id: "permissions",
    label: "Permissions",
    group: "Access control",
    icon: KeySquare,
    href: "/permissions",
    keywords: "matrix access",
  },
  {
    id: "activity",
    label: "Activity Logs",
    group: "Workspace",
    icon: Activity,
    href: "/activity",
    keywords: "audit events history",
  },
  {
    id: "profile",
    label: "Profile",
    group: "Workspace",
    icon: UserRound,
    href: "/profile",
    keywords: "account avatar password sessions",
  },
  {
    id: "preferences",
    label: "Preferences",
    group: "Settings",
    icon: Settings2,
    href: "/settings",
    keywords: "theme accent appearance",
  },
];
