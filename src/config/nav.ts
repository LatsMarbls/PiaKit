import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Calendar,
  CreditCard,
  FileText,
  Folder,
  Inbox,
  LayoutGrid,
  List,
  ShieldCheck,
  Users,
} from "lucide-react";

export type NavChild = {
  label: string;
  href: string;
  count?: number;
};

export type NavItem = {
  label: string;
  href?: string;
  icon?: LucideIcon;
  count?: number;
  children?: NavChild[];
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

export const appConfig = {
  name: "LatsMarbls",
  plan: "Enterprise",
  product: "LatsMarbls",
  user: {
    name: "June Lee",
    email: "june@acme.com",
    initials: "JL",
  },
};

export const navGroups: NavGroup[] = [
  {
    label: "Platform",
    items: [
      { label: "Inbox", href: "/inbox", icon: Inbox, count: 12 },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Projects", href: "/projects", icon: Folder },
      { label: "Calendar", href: "/calendar", icon: Calendar },
      { label: "Team", href: "/team", icon: Users },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Reports", href: "/reports", icon: FileText },
      { label: "Billing", href: "/billing", icon: CreditCard },
    ],
  },
  {
    label: "Access control",
    items: [
      {
        label: "Admin",
        icon: ShieldCheck,
        children: [
          { label: "Admins", href: "/admins" },
          { label: "Roles", href: "/roles" },
          { label: "Permissions", href: "/permissions" },
        ],
      },
      { label: "Activity log", href: "/activity", icon: Activity },
    ],
  },
];

export const pageMeta: Record<string, { title: string; subtitle?: string; group?: string }> = {
  "/customers": {
    title: "Customers",
    subtitle:
      "Customer records with plan, status and last activity — search, filter and sort across every tab.",
    group: "Workspace",
  },
  "/projects": { title: "Projects", group: "Workspace" },
  "/activity": { title: "Activity Log", group: "Workspace" },
  "/reports": { title: "Reports", group: "Workspace" },
  "/settings": { title: "Preferences", group: "Settings" },
  "/admins": { title: "Admins", group: "Access control" },
  "/roles": { title: "Roles", group: "Access control" },
  "/permissions": { title: "Permissions", group: "Access control" },
  "/inbox": { title: "Inbox", group: "Platform" },
  "/calendar": { title: "Calendar", group: "Platform" },
  "/team": { title: "Team", group: "Platform" },
  "/analytics": { title: "Analytics", group: "Insights" },
  "/billing": { title: "Billing", group: "Insights" },
  "/kit": { title: "Kit", group: "Reference" },
};

export const viewToggleOptions = [
  { value: "list", icon: List },
  { value: "grid", icon: LayoutGrid },
] as const;
