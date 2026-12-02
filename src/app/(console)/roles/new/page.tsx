"use client";

import * as React from "react";
import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { ConsoleShell } from "@/components/starter/console-shell";
import {
  Btn,
  LabelRow,
  Panel,
  Pill,
  StarterTabs,
} from "@/components/starter/ui";
import { PermissionGroupsEdit } from "@/components/starter/console-parts";
import { allPermissionKeys, type PermissionKey } from "@/access-control/catalog";
import { catalogEntries } from "@/access-control/catalog";
import { createRoleAction } from "@/access-control/actions";
import { useRouter } from "next/navigation";

export default function RoleCreatePage() {
  const router = useRouter();
  const [tab, setTab] = React.useState("permissions");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const modules = new Set(
    catalogEntries
      .filter((permission) => selected.includes(permission.key))
      .map((permission) => permission.module)
  ).size;

  async function createRole() {
    setError(null);
    setSaving(true);
    const result = await createRoleAction({
      name: name.trim(),
      description: description.trim(),
      permissions: selected as PermissionKey[]
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.push("/roles");
    router.refresh();
  }

  return (
    <ConsoleShell
      variant="status"
      active="roles"
      breadcrumbs={[
        { label: "Access control" },
        { label: "Roles", href: "/roles" },
        { label: "New role" },
      ]}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-end gap-3">
          <div className="w-[252px] space-y-1.5">
            <LabelRow label="Role name" required />
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Content editor"
              className="h-[34px] w-full rounded-lg border border-ring bg-card px-2.5 text-[13px] outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Pill tone="neutral" className="mb-2">
            New role
          </Pill>
          <p className="mb-2 text-[11px] text-muted-foreground">
            Not saved yet · pick the permissions this role grants, then create it
          </p>
        </div>
        <Link
          href="/roles"
          className="inline-flex h-[34px] items-center justify-center rounded-lg border border-border bg-card px-3 text-[13px] font-medium hover:bg-muted"
        >
          Cancel
        </Link>
      </div>

      <StarterTabs
        items={[
          { value: "permissions", label: "Permissions" },
          { value: "details", label: "Details" },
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
                  Tick what this role needs · {selected.length} of {allPermissionKeys.length} granted
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Pill tone="neutral" size={18}>
                  New role
                </Pill>
                <button
                  type="button"
                  onClick={() =>
                    setSelected(
                      selected.length === allPermissionKeys.length
                        ? []
                        : allPermissionKeys
                    )
                  }
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Select all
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
                  Updates as you tick permissions
                </p>
              </div>
              <div className="divide-y divide-border-subtle px-4">
                {[
                  ["Name", "Not set yet"],
                  ["Permissions granted", `${selected.length} of ${allPermissionKeys.length}`],
                  ["Modules touched", modules ? `${modules} of 5` : "None"],
                  ["Members", "Assigned later"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2.5">
                    <span className="text-[10px] text-muted-foreground">{label}</span>
                    <span className="text-[10px] font-medium text-neutral-700">{value}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel className="space-y-2 p-4">
              <div className="flex items-center gap-2">
                <Users className="size-3 text-muted-foreground" />
                <p className="text-[10px] font-medium">No members yet</p>
              </div>
              <p className="text-[9px] leading-3 text-muted-foreground">
                Assign members to this role from the Admins page once it exists.
              </p>
              <Btn variant="outline" height={26} radius={6} className="gap-1.5 text-[10px]">
                <UserPlus className="size-3" />
                Assign a member
              </Btn>
            </Panel>

            <p className="text-[10px] leading-4 text-muted-foreground">
              Roles add permissions on top of a member’s role stack; nothing is granted until
              this one is created and assigned.
            </p>

            <div className="flex items-center justify-end gap-2">
              {error ? (
                <p className="mr-auto text-[11px] text-destructive">{error}</p>
              ) : null}
              <Btn
                variant="outline"
                height={30}
                onClick={() => {
                  setSelected([]);
                  setName("");
                  setDescription("");
                }}
                className="text-[11px]"
              >
                Reset
              </Btn>
              <Btn
                variant="primary"
                height={30}
                className="text-[11px]"
                disabled={saving || !name.trim()}
                onClick={createRole}
              >
                {saving ? "Creating…" : "Create role"}
              </Btn>
            </div>
          </div>
        </div>
      ) : (
        <Panel className="max-w-[744px] space-y-4 p-4">
          <div className="space-y-1.5">
            <LabelRow label="Role name" required />
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Content editor"
              className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <LabelRow label="Description" />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What can this role do?"
              className="min-h-24 w-full rounded-[7px] border border-border bg-card px-2.5 py-2 text-[12px] outline-none"
            />
          </div>
        </Panel>
      )}
    </ConsoleShell>
  );
}
