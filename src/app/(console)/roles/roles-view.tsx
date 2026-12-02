"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { History, Lock, Pencil, Plus, Search, Shield, Trash2 } from "lucide-react";
import { ConsoleShell } from "@/components/starter/console-shell";
import { deleteRoleAction } from "@/access-control/actions";
import {
  IconBtn,
  PageTitle,
  Panel,
  Pill,
  StarterTabs,
} from "@/components/starter/ui";

export type RoleListItem = {
  id: string;
  name: string;
  description: string;
  permissions: string;
  members: string;
  isLocked: boolean;
  isSuperAdmin: boolean;
};

export function RolesView({
  roles,
  actorRoleName,
  canManage,
  activity,
}: {
  roles: RoleListItem[];
  actorRoleName: string;
  canManage: boolean;
  activity: { id: string; when: string; actor: string; event: string; reference: string }[];
}) {
  const [tab, setTab] = React.useState("roles");
  const [query, setQuery] = React.useState("");
  const router = useRouter();
  const builtIn = roles.filter((role) => role.isLocked).length;
  const term = query.trim().toLowerCase();
  const filtered = roles.filter(
    (role) =>
      !term ||
      role.name.toLowerCase().includes(term) ||
      role.description.toLowerCase().includes(term)
  );

  return (
    <ConsoleShell
      variant="status"
      active="roles"
      breadcrumbs={[{ label: "Access control" }, { label: "Roles" }]}
    >
      <PageTitle
        size={22}
        title="Roles"
        subtitle="Group permissions into roles and assign them to admins. Only Super Admin can create or change roles."
        actions={
          canManage ? (
            <Link
              href="/roles/new"
              className="inline-flex h-[34px] items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-[13px] font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
            >
              <Plus className="size-3" />
              Create role
            </Link>
          ) : null
        }
      />

      <StarterTabs
        items={[
          { value: "roles", label: "Roles" },
          { value: "activity", label: "Activity Log", icon: History },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "roles" ? (
        <>
          <p className="text-[11px] text-brand">
            You&apos;re signed in as {actorRoleName}
            {canManage
              ? " — the only role allowed to create, edit or delete roles."
              : "."}
          </p>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search role name or description…"
                className="h-[30px] w-[260px] rounded-[7px] border border-border bg-card pr-2.5 pl-8 text-[12px] outline-none focus:border-ring"
              />
            </div>
            <div className="flex-1" />
            <span className="text-[11px] text-muted-foreground">
              {roles.length} roles · {builtIn} built-in
            </span>
          </div>

          <Panel className="overflow-hidden" radius={12}>
            <div className="flex h-8 items-center gap-2.5 border-b border-border bg-neutral-50 px-4 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
              <span className="w-[250px] min-[1600px]:w-[20%]">Role</span>
              <span className="w-[508px] min-[1600px]:w-[46%]">Description</span>
              <span className="w-[110px] min-[1600px]:w-[12%]">Permissions</span>
              <span className="w-[100px] min-[1600px]:w-[10%]">Members</span>
              <span className="flex-1 min-[1600px]:hidden" />
              <span className="w-[96px] min-[1600px]:w-[12%]">Actions</span>
            </div>
            {filtered.map((role) => (
              <div
                key={role.id}
                className="flex h-[50px] items-center gap-2.5 border-b border-border-subtle px-4 last:border-0 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
              >
                <div className="flex w-[250px] items-center gap-2 min-[1600px]:w-[20%]">
                  <Link
                    href={`/roles/${role.id}`}
                    className="truncate text-[13px] font-medium hover:underline"
                  >
                    {role.name}
                  </Link>
                  {role.isLocked ? <Pill tone="brand">Built-in</Pill> : null}
                </div>
                <span className="w-[508px] truncate text-[12px] text-muted-foreground min-[1600px]:w-[46%]">
                  {role.description}
                </span>
                <span className="w-[110px] text-[12px] text-muted-foreground min-[1600px]:w-[12%]">
                  {role.permissions}
                </span>
                <span className="w-[100px] text-[12px] text-muted-foreground min-[1600px]:w-[10%]">
                  {role.members}
                </span>
                <span className="flex-1 min-[1600px]:hidden" />
                <div className="flex w-[96px] items-center gap-1 min-[1600px]:w-[12%]">
                  {role.isLocked ? (
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Lock className="size-3" />
                      Locked
                    </span>
                  ) : canManage ? (
                    <>
                      <IconBtn
                        label={`Edit ${role.name}`}
                        icon={Pencil}
                        onClick={() => router.push(`/roles/${role.id}/edit`)}
                      />
                      <IconBtn
                        label={`View ${role.name}`}
                        icon={Shield}
                        onClick={() => router.push(`/roles/${role.id}`)}
                      />
                      <IconBtn
                        label={`Delete ${role.name}`}
                        icon={Trash2}
                        onClick={async () => {
                          if (!window.confirm(`Delete ${role.name}?`)) return;
                          const result = await deleteRoleAction(role.id);
                          if (result.error) window.alert(result.error);
                          else router.refresh();
                        }}
                      />
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </Panel>
        </>
      ) : (
        <Panel className="overflow-hidden">
          {activity.length === 0 ? (
            <p className="p-6 text-[12px] text-muted-foreground">
              No role changes recorded yet.
            </p>
          ) : (
            activity.map((event) => (
              <div
                key={event.id}
                className="flex h-[34px] items-center gap-3 border-b border-border-subtle px-4 text-[12px] last:border-0"
              >
                <span className="w-[150px] text-muted-foreground">{event.when}</span>
                <span className="w-[180px] truncate">{event.actor}</span>
                <span className="flex-1">{event.event}</span>
                <span className="w-[180px] truncate text-muted-foreground">
                  {event.reference}
                </span>
              </div>
            ))
          )}
        </Panel>
      )}
    </ConsoleShell>
  );
}
