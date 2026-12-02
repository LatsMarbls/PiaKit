export type AdminStatus = "active" | "invited" | "suspended" | "archived";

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

export type AdminActivityRow = {
  id: string;
  when: string;
  actor: string;
  initials: string;
  event: string;
  reference: string;
};

export type AdminCanManage = {
  invite: boolean;
  reset: boolean;
  archive: boolean;
  assign: boolean;
};
