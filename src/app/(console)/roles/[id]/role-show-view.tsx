"use client";

import * as React from "react";
import Link from "next/link";
import { History, Info, Pencil, UserCog, Users } from "lucide-react";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Panel, Pill, StarterTabs } from "@/components/starter/ui";
import { MemberRow, PermissionGroupsView } from "@/components/starter/console-parts";
type RoleShowMember = {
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

export function RoleShowView({
  role,
  members,
  granted,
}: {
  role: RoleShowData;
  members: RoleShowMember[];
  granted: string[];
}) {

  const [tab, setTab] = React.useState("members");

  return (
    <ConsoleShell
      variant="status"
      active="roles"
      breadcrumbs={[
        { label: "Access control" },
        { label: "Roles", href: "/roles" },
        { label: role.name },
      ]}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-muted text-neutral-600">
            <UserCog className="size-[19px]" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[20px] leading-6 font-medium">{role.name}</h1>
              <Pill tone={role.isLocked ? "brand" : "neutral"}>{role.isLocked ? "Built-in" : "Custom role"}</Pill>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {role.description} · created {role.createdLabel}
            </p>
          </div>
        </div>
        {role.isLocked ? (
          <span className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-muted-foreground">
            <Pencil className="size-3" />
            Locked role
          </span>
        ) : (
          <Link
            href={`/roles/${role.id}/edit`}
            className="inline-flex h-[34px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-[13px] font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
          >
            <Pencil className="size-3" />
            Edit role
          </Link>
        )}
      </div>

      <StarterTabs
        items={[
          { value: "members", label: "Members", icon: Users },
          { value: "activity", label: "Activity Log", icon: History },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "members" ? (
        <div className="grid items-start gap-4 lg:grid-cols-[660px_minmax(0,1fr)]">
          <Panel className="overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <p className="text-[12px] font-medium">Members with this role</p>
              <p className="text-[11px] text-muted-foreground">
                {members.length} {members.length === 1 ? "member" : "members"} · they inherit every permission granted below
              </p>
            </div>
            {members.map((member) => (
              <MemberRow key={member.id} member={member} />
            ))}
            <div className="flex items-start gap-2 bg-neutral-50 px-4 py-3 text-[11px] text-muted-foreground dark:bg-neutral-900/50">
              <Info className="mt-px size-3 shrink-0" />
              Members get this role when an owner assigns it from the Admins page.
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <p className="text-[12px] font-medium">Available permissions</p>
                <p className="text-[11px] text-muted-foreground">
                  View only · {role.permissionCount} of {role.totalPermissions} granted to this role
                </p>
              </div>
              <Pill tone="neutral" size={18}>
                View only
              </Pill>
            </div>
            <div className="space-y-2 p-3">
              <PermissionGroupsView granted={granted} />
            </div>
            <p className="border-t border-border-subtle px-4 py-3 text-[11px] text-muted-foreground">
              Permissions are read-only here. Use “Edit role” to change what this role can do.
            </p>
          </Panel>
        </div>
      ) : (
        <Panel className="p-6 text-[12px] text-muted-foreground">
          No activity recorded for this role yet.
        </Panel>
      )}
    </ConsoleShell>
  );
}
