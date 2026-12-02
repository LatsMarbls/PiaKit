export type AdminStatus = "active" | "invited" | "suspended" | "archived";
export type RoleName = "Owner" | "Admin" | "Support" | "Viewer";

export type AdminRow = {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  roleId?: string | null;
  status: AdminStatus;
  mfa: boolean;
  lastActive: string;
  phone?: string | null;
  pendingInviteId?: string;
  createdAt?: number;
};

export const admins: AdminRow[] = [
  {
    id: "june",
    name: "June Lee",
    email: "june@acme.com",
    initials: "JL",
    role: "Owner",
    status: "active",
    mfa: true,
    lastActive: "Active now",
  },
  {
    id: "maya",
    name: "Maya Rahman",
    email: "maya@acme.com",
    initials: "MR",
    role: "Admin",
    status: "active",
    mfa: true,
    lastActive: "2 hours ago",
  },
  {
    id: "tomas",
    name: "Tomas Silva",
    email: "tomas@acme.com",
    initials: "TS",
    role: "Admin",
    status: "invited",
    mfa: false,
    lastActive: "Invite sent Jun 18",
  },
  {
    id: "priya",
    name: "Priya Nair",
    email: "priya@acme.com",
    initials: "PN",
    role: "Support",
    status: "active",
    mfa: true,
    lastActive: "Yesterday, 18:04",
  },
  {
    id: "kai",
    name: "Kai Osei",
    email: "kai@acme.com",
    initials: "KO",
    role: "Viewer",
    status: "suspended",
    mfa: false,
    lastActive: "Jun 14, 2024",
  },
  {
    id: "ada",
    name: "Ada Duarte",
    email: "ada@acme.com",
    initials: "AD",
    role: "Admin",
    status: "active",
    mfa: true,
    lastActive: "3 days ago",
  },
];

export const adminCounts = { all: 24, active: 19, invited: 3, suspended: 2 };

export type RoleRow = {
  id: string;
  name: string;
  builtIn?: boolean;
  description: string;
  permissions: string;
  members: string;
  locked?: boolean;
};

export const roles: RoleRow[] = [
  {
    id: "super-admin",
    name: "Super Admin",
    builtIn: true,
    description: "Built-in owner role — cannot be edited or deleted",
    permissions: "15 of 15",
    members: "1 member",
    locked: true,
  },
  {
    id: "admin",
    name: "Admin",
    description: "Full access except billing and archiving",
    permissions: "7 of 15",
    members: "3 members",
  },
  {
    id: "support",
    name: "Support",
    description: "Read records and reply to customers",
    permissions: "2 of 15",
    members: "4 members",
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Read-only access to the console",
    permissions: "1 of 15",
    members: "2 members",
  },
];

export type PermissionRole = "sa" | "ad" | "su" | "vw";

export const roleMeta: Record<
  PermissionRole,
  { label: string; short: string; className: string }
> = {
  sa: { label: "Super Admin", short: "SA", className: "bg-brand-soft text-brand" },
  ad: { label: "Admin", short: "AD", className: "bg-muted text-neutral-600" },
  su: { label: "Support", short: "SU", className: "bg-muted text-neutral-600" },
  vw: { label: "Viewer", short: "VW", className: "bg-muted text-neutral-600" },
};

export type Permission = {
  id: string;
  module: "Members" | "Roles" | "Billing" | "Security" | "Activity Log";
  label: string;
  description: string;
  granted: PermissionRole[];
};

export const permissions: Permission[] = [
  {
    id: "members-view",
    module: "Members",
    label: "Members › View",
    description: "See admins and their details",
    granted: ["sa", "ad", "su", "vw"],
  },
  {
    id: "members-invite",
    module: "Members",
    label: "Members › Invite",
    description: "Invite a new member by email",
    granted: ["sa", "ad"],
  },
  {
    id: "members-archive",
    module: "Members",
    label: "Members › Archive",
    description: "Archive or suspend a member",
    granted: ["sa"],
  },
  {
    id: "members-reset",
    module: "Members",
    label: "Members › Reset password",
    description: "Send a password reset link",
    granted: ["sa", "ad"],
  },
  {
    id: "roles-view",
    module: "Roles",
    label: "Roles › View",
    description: "View roles and their permission sets",
    granted: ["sa", "ad"],
  },
  {
    id: "roles-create",
    module: "Roles",
    label: "Roles › Create",
    description: "Create a custom role",
    granted: ["sa"],
  },
  {
    id: "roles-edit",
    module: "Roles",
    label: "Roles › Edit",
    description: "Change a role's permissions",
    granted: ["sa"],
  },
  {
    id: "roles-delete",
    module: "Roles",
    label: "Roles › Delete",
    description: "Delete a custom role",
    granted: ["sa"],
  },
  {
    id: "roles-assign",
    module: "Roles",
    label: "Roles › Assign",
    description: "Assign a role to a member",
    granted: ["sa", "ad"],
  },
  {
    id: "billing-view",
    module: "Billing",
    label: "Billing › View",
    description: "See plan, invoices and usage",
    granted: ["sa"],
  },
  {
    id: "billing-manage",
    module: "Billing",
    label: "Billing › Manage",
    description: "Change plan or payment method",
    granted: ["sa"],
  },
  {
    id: "security-mfa",
    module: "Security",
    label: "Security › Require MFA",
    description: "Require emailed OTP at sign-in",
    granted: ["sa"],
  },
  {
    id: "security-revoke",
    module: "Security",
    label: "Security › Revoke sessions",
    description: "Sign out other sessions",
    granted: ["sa", "ad"],
  },
  {
    id: "activity-view",
    module: "Activity Log",
    label: "Activity Log › View",
    description: "Read the activity log",
    granted: ["sa", "ad"],
  },
  {
    id: "activity-export",
    module: "Activity Log",
    label: "Activity Log › Export",
    description: "Export activity as CSV",
    granted: ["sa"],
  },
];

export const permissionModules = [
  { id: "Members", count: 4 },
  { id: "Roles", count: 5 },
  { id: "Billing", count: 2 },
  { id: "Security", count: 2 },
  { id: "Activity Log", count: 2 },
] as const;

export const adminRoleGrants = permissions.filter((permission) =>
  permission.granted.includes("ad")
);

export const roleMembers = [
  {
    id: "june",
    name: "June Lee",
    email: "june@acme.com",
    initials: "JL",
    status: "Active" as const,
    mfa: true,
  },
  {
    id: "maya",
    name: "Maya Rahman",
    email: "maya@acme.com",
    initials: "MR",
    status: "Active" as const,
    mfa: true,
  },
  {
    id: "tomas",
    name: "Tomas Silva",
    email: "tomas@acme.com",
    initials: "TS",
    status: "Invited" as const,
    mfa: false,
  },
];

export const preferencesThemes = [
  {
    id: "light",
    name: "Light",
    note: "Default · white surfaces, black primary actions",
    nav: "#FAFAFA",
    main: "#FFFFFF",
    border: "#E5E5E5",
    text: "#171717",
    primary: "#171717",
  },
  {
    id: "dark",
    name: "Dark",
    note: "Low-light console · same layout, inverted surfaces",
    nav: "#141414",
    main: "#0A0A0A",
    border: "#262626",
    text: "#FAFAFA",
    primary: "#FAFAFA",
  },
  {
    id: "slate",
    name: "Slate",
    note: "Cool grey surfaces for long review sessions",
    nav: "#F1F5F9",
    main: "#F8FAFC",
    border: "#E2E8F0",
    text: "#0F172A",
    primary: "#0F172A",
  },
  {
    id: "zinc",
    name: "Zinc",
    note: "Softer neutrals, warmer than Slate",
    nav: "#F4F4F5",
    main: "#FAFAFA",
    border: "#E4E4E7",
    text: "#18181B",
    primary: "#18181B",
  },
] as const;

export const accentColours = [
  { name: "Neutral", value: "#737373" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Violet", value: "#6D28D9" },
  { name: "Emerald", value: "#10B981" },
  { name: "Rose", value: "#F43F5E" },
  { name: "Amber", value: "#F59E0B" },
] as const;

export const activityEvents = [
  {
    id: "1",
    when: "Jun 18, 09:41",
    actor: "June Lee",
    initials: "JL",
    event: "Signed in from a new device",
    reference: "Chrome · macOS",
  },
  {
    id: "2",
    when: "Jun 17, 16:02",
    actor: "Maya Rahman",
    initials: "MR",
    event: "Upgraded the account to Enterprise",
    reference: "acct_1P4xZ2",
  },
  {
    id: "3",
    when: "Jun 14, 11:20",
    actor: "System",
    initials: "SY",
    event: "Invoice #1042 paid — $1,240",
    reference: "inv_1042",
  },
  {
    id: "4",
    when: "Jun 12, 08:55",
    actor: "Priya Nair",
    initials: "PN",
    event: "Enabled SSO for the workspace",
    reference: "settings/sso",
  },
];
