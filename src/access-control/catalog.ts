export const permissionCatalog = {
  Members: {
    "members.view": "See admins and their details",
    "members.invite": "Invite a new member by email",
    "members.archive": "Archive or suspend a member",
    "members.reset": "Send a password reset link",
  },
  Roles: {
    "roles.view": "View roles and their permission sets",
    "roles.create": "Create a custom role",
    "roles.edit": "Change a role's permissions",
    "roles.delete": "Delete a custom role",
    "roles.assign": "Assign a role to a member",
  },
  Billing: {
    "billing.view": "See plan, invoices and usage",
    "billing.manage": "Change plan or payment method",
  },
  Security: {
    "security.require_mfa": "Require emailed OTP at sign-in",
    "security.revoke_sessions": "Sign out other sessions",
  },
  "Activity Log": {
    "activity.view": "Read the activity log",
    "activity.export": "Export activity as CSV",
  },
} as const;

export type PermissionModule = keyof typeof permissionCatalog;
export type PermissionKey = {
  [M in PermissionModule]: keyof (typeof permissionCatalog)[M];
}[PermissionModule];

export type CatalogEntry = {
  key: PermissionKey;
  module: PermissionModule;
  label: string;
  description: string;
};

export const catalogEntries: CatalogEntry[] = (
  Object.entries(permissionCatalog) as [
    PermissionModule,
    Record<string, string>,
  ][]
).flatMap(([module, entries]) =>
  Object.entries(entries).map(([key, description]) => ({
    key: key as PermissionKey,
    module,
    label: humanizePermission(key),
    description,
  }))
);

export const allPermissionKeys = catalogEntries.map((entry) => entry.key);

export function humanizePermission(key: string) {
  const [module, action] = key.split(".");
  return `${titleCase(module)} › ${titleCase(action.replaceAll("_", " "))}`;
}

function titleCase(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function permissionsByModule() {
  const modules = new Map<PermissionModule, CatalogEntry[]>();
  for (const entry of catalogEntries) {
    const list = modules.get(entry.module) ?? [];
    list.push(entry);
    modules.set(entry.module, list);
  }
  return [...modules.entries()].map(([module, entries]) => ({ module, entries }));
}
