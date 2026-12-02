"use client";

import * as React from "react";
import Link from "next/link";
import { History, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { allPermissionKeys, type PermissionKey } from "@/access-control/catalog";
import { deleteRoleAction, updateRoleAction } from "@/access-control/actions";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, LabelRow, Panel, Pill, StarterTabs } from "@/components/starter/ui";
import {
  MemberRow,
  PermissionGroupsEdit,
} from "@/components/starter/console-parts";
type RoleEditMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  status: "Active" | "Invited";
  mfa: boolean;
};

export type RoleEditData = {
  id: string;
  name: string;
  description: string;
  createdLabel: string;
  isLocked: boolean;
};

export function RoleEditForm({
  role,
  initialSelected,
  members,
  canManage,
}: {
  role: RoleEditData;
  initialSelected: string[];
  members: RoleEditMember[];
  canManage: boolean;
}) {

  const router = useRouter();
  const [tab, setTab] = React.useState("permissions");
  const [name, setName] = React.useState(role.name);
  const [selected, setSelected] = React.useState<string[]>(initialSelected);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function save() {
    setError(null);
    setSaving(true);
    const result = await updateRoleAction(role.id, {
      name: name.trim(),
      description: role.description,
      permissions: selected as PermissionKey[],
    });
    setSaving(false);
    if (result.error) return setError(result.error);
    router.push(`/roles/${role.id}`);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm(`Delete ${role.name}?`)) return;
    const result = await deleteRoleAction(role.id);
    if (result.error) return setError(result.error);
    router.push("/roles");
    router.refresh();
  }

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <ConsoleShell
      variant="status"
      active="roles"
      breadcrumbs={[
        { label: "Access control" },
        { label: "Roles", href: "/roles" },
        { label: "Admin — edit" },
      ]}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-end gap-3">
          <div className="w-[252px] space-y-1.5">
            <LabelRow label="Role name" required />
            <input
              value={name} onChange={(event) => setName(event.target.value)}
              className="h-[34px] w-full rounded-lg border border-ring bg-card px-2.5 text-[13px] outline-none"
            />
          </div>
          <Pill tone="neutral" className="mb-2">
            Custom role
          </Pill>
          <p className="mb-2 text-[11px] text-muted-foreground">
            Full access except billing and archiving · created Jan 12, 2024
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/roles/${role.id}`}
            className="inline-flex h-[34px] items-center justify-center rounded-lg border border-border bg-card px-3 text-[13px] font-medium hover:bg-muted"
          >
            Cancel
          </Link>
          <Btn
            variant="primary"
            height={34}
            radius={8}
            onClick={save} disabled={saving || !name.trim()}
          >
            Save changes
          </Btn>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
          {error}
        </p>
      ) : null}

      <StarterTabs
        items={[
          { value: "permissions", label: "Permissions" },
          { value: "members", label: "Members" },
          { value: "activity", label: "Activity Log", icon: History },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "permissions" ? (
        <div className="grid gap-4 lg:grid-cols-[744px_minmax(0,1fr)]">
          <Panel>
            <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
              <div>
                <p className="text-[12px] font-medium">Available permissions</p>
                <p className="text-[11px] text-muted-foreground">
                  Tick what this role can do · {selected.length} of {allPermissionKeys.length} granted
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Pill tone="neutral" size={18}>
                  Editing
                </Pill>
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Clear all
                </button>
              </div>
            </div>
            <div className="p-3">
              <PermissionGroupsEdit selected={selected} onToggle={toggle} />
            </div>
          </Panel>

          <div className="space-y-4">
            <Panel className="overflow-hidden">
              <div className="border-b border-border px-4 py-3">
                <p className="text-[12px] font-medium">Members with this role</p>
                <p className="text-[11px] text-muted-foreground">
                  {members.length} {members.length === 1 ? "member" : "members"} · inherit these permissions
                </p>
              </div>
              {members.map((member) => (
                <MemberRow key={member.id} member={member} compact />
              ))}
              <div className="p-3">
                <Btn variant="outline" height={28} radius={7} block className="gap-1.5">
                  <Plus className="size-3" />
                  Assign a member
                </Btn>
              </div>
            </Panel>

            <p className="text-[11px] leading-4 text-muted-foreground">
              Saving applies the new permissions to all {members.length} members at once. Removed access takes
              effect on their next sign-in.
            </p>

            <Panel className="space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium">Delete this role</p>
                <Trash2 className="size-3 text-destructive" />
              </div>
              <p className="text-[10px] text-muted-foreground">
                Members lose its permissions and fall back to no role.
              </p>
              <Btn
                variant="danger"
                height={26}
                radius={6}
                className="text-[10px]"
                onClick={remove}
                disabled={!canManage}
              >
                Delete role
              </Btn>
            </Panel>
          </div>
        </div>
      ) : tab === "members" ? (
        <Panel className="overflow-hidden">
          {members.map((member) => (
            <MemberRow key={member.id} member={member} />
          ))}
        </Panel>
      ) : (
        <Panel className="p-6 text-[12px] text-muted-foreground">
          No activity recorded for this role yet.
        </Panel>
      )}
    </ConsoleShell>
  );
}
