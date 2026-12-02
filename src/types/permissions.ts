import type { PermissionKey } from "@/access-control/catalog";
import type { PermissionRole } from "@/modules/starter/data";

export type PermissionRow = {
  key: PermissionKey;
  module: string;
  label: string;
  description: string;
  granted: PermissionRole[];
};

export type RoleColumn = {
  code: PermissionRole;
  key: string;
  name: string;
  members: number;
  permissionCount: number;
};
