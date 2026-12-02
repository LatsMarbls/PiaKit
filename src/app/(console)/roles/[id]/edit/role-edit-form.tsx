"use client";

import * as React from "react";
import Link from "next/link";
import { History, KeySquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { allPermissionKeys, catalogEntries, type PermissionKey } from "@/access-control/catalog";
import { updateRoleAction } from "@/access-control/actions";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, LabelRow, Panel, Pill, StarterTabs } from "@/components/starter/ui";
import { PermissionGroupsEdit } from "@/components/starter/console-parts";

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
  canManage,
}: {
  role: RoleEditData;
  initialSelected: string[];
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

  const modules = new Set(
    catalogEntries
      .filter((entry) => selected.includes(entry.key))
      .map((entry) => entry.module)
  ).size;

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
        { label: role.name },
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
            {role.description || "No description"} · created {role.createdLabel}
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
            onClick={save} disabled={saving || !name.trim() || !canManage}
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
          { value: "permissions", label: "Permissions", icon: KeySquare },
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
            <Panel>
              <div className="border-b border-border px-4 py-3">
                <p className="text-[12px] font-medium">Role summary</p>
                <p className="text-[11px] text-muted-foreground">
                  Updates as you change this role
                </p>
              </div>
              <div className="divide-y divide-border-subtle px-4">
                {[
                  ["Name", name.trim() || "Not set yet"],
                  ["Permissions granted", `${selected.length} of ${allPermissionKeys.length}`],
                  ["Modules touched", modules ? `${modules} of 5` : "None"],
                  ["Assigned", "At account creation"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2.5">
                    <span className="text-[10px] text-muted-foreground">{label}</span>
                    <span className="text-[10px] font-medium text-neutral-700">{value}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <p className="text-[10px] leading-4 text-muted-foreground">
              Roles are assigned when an admin account is created. Changes apply to the accounts
              that already hold this role.
            </p>
          </div>
        </div>
      ) : (
        <Panel className="p-6 text-[12px] text-muted-foreground">
          No activity recorded for this role yet.
        </Panel>
      )}
    </ConsoleShell>
  );
}
