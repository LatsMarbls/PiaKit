export type CustomerStatus = "active" | "pending" | "archived" | "invited";

export type Customer = {
  id: string;
  name: string;
  email: string;
  initials: string;
  status: CustomerStatus;
  plan: "Enterprise" | "Team" | "Pro" | "Starter" | "Free";
  since: string;
  spend: string;
  projects: number;
  seats: number;
  lastActive: string;
  company: string;
  billingAccount: string;
};

export const customerStatusTone = {
  active: "success",
  pending: "warning",
  archived: "neutral",
  invited: "warning",
} as const;

export const customerStatusLabel: Record<CustomerStatus, string> = {
  active: "Active",
  pending: "Pending",
  archived: "Archived",
  invited: "Invited",
};
