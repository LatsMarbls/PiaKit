import { allPermissionKeys, type PermissionKey } from "./catalog";

export const SUPER_ADMIN_ROLE_KEY = "super_admin";

export type SystemRoleSeed = {
  key: string;
  name: string;
  description: string;
  locked: boolean;
  permissions: "*" | PermissionKey[];
};

export const systemRoles: SystemRoleSeed[] = [
  {
    key: SUPER_ADMIN_ROLE_KEY,
    name: "Super Admin",
    description: "Built-in owner role — cannot be edited or deleted",
    locked: true,
    permissions: "*",
  },
  {
    key: "admin",
    name: "Admin",
    description: "Full access except billing and archiving",
    locked: false,
    permissions: [
      "members.view",
      "members.invite",
      "members.reset",
      "roles.view",
      "roles.assign",
      "security.revoke_sessions",
      "activity.view",
    ],
  },
  {
    key: "support",
    name: "Support",
    description: "Read records and reply to customers",
    locked: false,
    permissions: ["members.view"],
  },
  {
    key: "viewer",
    name: "Viewer",
    description: "Read-only access to the console",
    locked: false,
    permissions: ["members.view"],
  },
];

export const editableDefaultRoles = systemRoles.filter((role) => !role.locked);

export function permissionsForSeed(role: SystemRoleSeed): PermissionKey[] {
  return role.permissions === "*" ? allPermissionKeys : role.permissions;
}
