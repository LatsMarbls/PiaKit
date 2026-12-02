export type RoleListItem = {
  id: string;
  name: string;
  description: string;
  permissions: string;
  members: string;
  isLocked: boolean;
  isSuperAdmin: boolean;
};

export type RoleShowMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  status: "Active" | "Invited";
  mfa: boolean;
};

export type RoleShowData = {
  id: string;
  name: string;
  description: string;
  permissionCount: number;
  totalPermissions: number;
  isLocked: boolean;
  createdLabel: string;
};

export type RoleEditData = {
  id: string;
  name: string;
  description: string;
  createdLabel: string;
  isLocked: boolean;
};
