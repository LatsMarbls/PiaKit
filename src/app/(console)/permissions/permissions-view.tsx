"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Search } from "lucide-react";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, PageTitle, Panel, StarterTabs } from "@/components/starter/ui";
import {
  PermissionModuleHead,
  PermissionRoleDots,
} from "@/components/starter/console-parts";
import type {
  PermissionRow,
  RoleColumn,
} from "@/access-control/queries";
import { cn } from "@/lib/utils";
import { downloadCsv } from "@/lib/csv";

export function PermissionsView({
  rows,
  columns,
}: {
  rows: PermissionRow[];
  columns: RoleColumn[];
}) {
  const [filter, setFilter] = React.useState("All");
  const [query, setQuery] = React.useState("");
  const router = useRouter();

  const moduleNames = [...new Set(rows.map((row) => row.module))];
  const filters = [
    { id: "All", count: rows.length },
    ...moduleNames.map((module) => ({
      id: module,
      count: rows.filter((row) => row.module === module).length,
    })),
  ];

  const groups = moduleNames
    .filter((module) => filter === "All" || filter === module)
    .map((module) => ({
      module,
      count: rows.filter((row) => row.module === module).length,
      items: rows
        .filter((row) => row.module === module)
        .filter(
          (row) =>
            !query ||
            `${row.label} ${row.description}`
              .toLowerCase()
              .includes(query.toLowerCase())
        ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <ConsoleShell
      variant="status"
      active="permissions"
      breadcrumbs={[{ label: "Access control" }, { label: "Permissions" }]}
    >
      <PageTitle
        size={22}
        title="Permissions"
        subtitle="Every permission the console exposes, grouped by module. These are fixed — combine them into roles."
        actions={
          <Btn
            variant="outline"
            height={32}
            onClick={() =>
              downloadCsv("permissions.csv", [
                ["Permission", "Module", "Description", "Granted roles"],
                ...rows.map((row) => [
                  row.label,
                  row.module,
                  row.description,
                  columns
                    .filter((role) => row.granted.includes(role.code))
                    .map((role) => role.name)
                    .join(" | "),
                ]),
              ])
            }
          >
            <Download className="size-3" />
            Export list
          </Btn>
        }
      />

      <StarterTabs
        items={[
          { value: "permissions", label: "Permissions" },
          { value: "matrix", label: "Matrix view" },
        ]}
        value="permissions"
        onChange={(value) => {
          if (value === "matrix") router.push("/permissions/matrix");
        }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search permission or module…"
            className="h-[30px] w-[260px] rounded-[7px] border border-border bg-card pr-2.5 pl-8 text-[12px] outline-none focus:border-ring"
          />
        </div>
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "flex h-[26px] items-center gap-1.5 rounded-full border px-2.5 text-[11px]",
              filter === item.id
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                : "border-border text-muted-foreground hover:bg-muted"
            )}
          >
            {item.id === "All" ? "All" : item.id === "Activity Log" ? "Activity" : item.id}
            <span className="text-[10px] opacity-70">{item.count}</span>
          </button>
        ))}
        <div className="flex-1" />
        <span className="text-[11px] text-muted-foreground">
          {rows.length} permissions across {columns.length} roles · {moduleNames.length} modules
        </span>
      </div>

      <Panel className="overflow-hidden">
        {groups.map((group) => (
          <div key={group.module} className="border-b border-border-subtle last:border-0">
            <PermissionModuleHead module={group.module} count={group.count} />
            {group.items.map((permission) => (
              <div
                key={permission.key}
                className="flex h-10 items-center gap-4 border-t border-border-subtle px-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px]">{permission.label}</p>
                  <p className="text-[10px] text-muted-foreground">{permission.description}</p>
                </div>
                <PermissionRoleDots granted={permission.granted} />
              </div>
            ))}
          </div>
        ))}
      </Panel>

      <p className="text-[11px] text-muted-foreground">
        Permissions are fixed. Change what a role can do from{" "}
        <Link href="/roles" className="font-medium text-brand hover:underline">
          Roles
        </Link>
        .
      </p>
    </ConsoleShell>
  );
}
