"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Minus, Search } from "lucide-react";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, PageTitle, Panel, StarterTabs } from "@/components/starter/ui";
import { PermissionModuleHead } from "@/components/starter/console-parts";
import type { PermissionRow, RoleColumn } from "@/access-control/queries";
import { cn } from "@/lib/utils";
import { downloadCsv } from "@/lib/csv";

export function MatrixView({
  rows,
  columns,
}: {
  rows: PermissionRow[];
  columns: RoleColumn[];
}) {
  const [query, setQuery] = React.useState("");
  const router = useRouter();

  const moduleNames = [...new Set(rows.map((row) => row.module))];
  const groups = moduleNames.map((module) => ({
    module,
    count: rows.filter((row) => row.module === module).length,
    items: rows
      .filter((row) => row.module === module)
      .filter(
        (row) => !query || row.label.toLowerCase().includes(query.toLowerCase())
      ),
  }));

  return (
    <ConsoleShell
      variant="status"
      active="permissions"
      breadcrumbs={[{ label: "Access control" }, { label: "Permissions" }, { label: "Matrix" }]}
    >
      <PageTitle
        size={22}
        title="Permission matrix"
        subtitle="Every permission against every role — see at a glance which role can do what."
        actions={
          <Btn
            variant="outline"
            height={32}
            onClick={() =>
              downloadCsv("permission-matrix.csv", [
                ["Permission", ...columns.map((role) => role.name)],
                ...rows.map((row) => [
                  row.label,
                  ...columns.map((role) =>
                    row.granted.includes(role.code) ? "Yes" : "No"
                  ),
                ]),
              ])
            }
          >
            <Download className="size-3" />
            Export matrix
          </Btn>
        }
      />

      <StarterTabs
        items={[
          { value: "permissions", label: "Permissions" },
          { value: "matrix", label: "Matrix view" },
        ]}
        value="matrix"
        onChange={(value) => {
          if (value === "permissions") router.push("/permissions");
        }}
      />

      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search permission…"
            className="h-[30px] w-[260px] rounded-[7px] border border-border bg-card pr-2.5 pl-8 text-[12px] outline-none focus:border-ring"
          />
        </div>
        <div className="flex-1" />
        <span className="text-[11px] text-muted-foreground">
          {columns.length} roles · {rows.length} permissions
        </span>
      </div>

      <Panel className="overflow-hidden">
        <div className="flex h-8 items-center gap-2 border-b border-border bg-neutral-50 px-4 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
          <span className="flex-1">Permission</span>
          {columns.map((role) => (
            <span
              key={role.code}
              className="w-24 text-center text-[11px] tracking-normal normal-case"
            >
              {role.name}
            </span>
          ))}
        </div>

        {groups.map((group) => (
          <div key={group.module} className="border-b border-border-subtle last:border-0">
            <PermissionModuleHead module={group.module} count={group.count} />
            {group.items.map((permission) => (
              <div
                key={permission.key}
                className="flex h-[34px] items-center gap-2 border-t border-border-subtle px-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
              >
                <span className="flex-1 truncate text-[11px]">{permission.label}</span>
                {columns.map((role) => {
                  const granted = permission.granted.includes(role.code);
                  return (
                    <span key={role.code} className="flex w-24 justify-center">
                      <span
                        className={cn(
                          "flex size-[18px] items-center justify-center rounded-full",
                          granted
                            ? "bg-success-soft text-success"
                            : "bg-muted text-neutral-400"
                        )}
                      >
                        {granted ? (
                          <Check className="size-2.5" />
                        ) : (
                          <Minus className="size-2.5" />
                        )}
                      </span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </Panel>
    </ConsoleShell>
  );
}
