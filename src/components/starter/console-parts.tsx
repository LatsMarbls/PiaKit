import * as React from "react";
import {
  Activity,
  Check,
  CreditCard,
  History,
  Minus,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Pill, StarterAvatar } from "@/components/starter/ui";
import { catalogEntries } from "@/access-control/catalog";
import { roleMeta, type PermissionRole } from "@/modules/starter/data";

const moduleNames = [...new Set(catalogEntries.map((entry) => entry.module))];

export function RoleDot({
  role,
  className,
}: {
  role: PermissionRole;
  className?: string;
}) {
  const meta = roleMeta[role];
  return (
    <span
      title={meta.label}
      className={cn(
        "relative flex size-5 items-center justify-center rounded-full text-[8px] font-medium ring-2 ring-card transition-transform hover:z-10 hover:-translate-y-0.5",
        meta.className,
        className
      )}
    >
      {meta.short}
    </span>
  );
}

const MAX_VISIBLE_ROLE_AVATARS = 5;

export function PermissionRoleDots({ granted }: { granted: PermissionRole[] }) {
  const shown = granted.slice(0, MAX_VISIBLE_ROLE_AVATARS);
  const remaining = granted.length - shown.length;
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((role) => (
        <RoleDot key={role} role={role} />
      ))}
      {remaining > 0 ? (
        <span
          title={`${remaining} more ${remaining === 1 ? "role" : "roles"}`}
          aria-label={`${remaining} more ${remaining === 1 ? "role" : "roles"}`}
          className="relative flex size-5 items-center justify-center rounded-full bg-muted text-[8px] font-medium text-neutral-600 ring-2 ring-card transition-transform hover:z-10 hover:-translate-y-0.5"
        >
          +{remaining}
        </span>
      ) : null}
    </div>
  );
}

const moduleIcon: Record<string, LucideIcon> = {
  Members: Users,
  Roles: Shield,
  Billing: CreditCard,
  Security: Shield,
  "Activity Log": History,
};

export function PermissionGroupsView({ granted }: { granted: string[] }) {
  return (
    <div className="space-y-1.5">
      {moduleNames.map((module) => {
        const items = catalogEntries.filter((entry) => entry.module === module);
        const grantedCount = items.filter((item) => granted.includes(item.key)).length;
        const Icon = moduleIcon[module] ?? Activity;
        return (
          <div key={module} className="rounded-lg bg-muted/60 px-2.5 py-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12px] font-medium">
                <Icon className="size-3 text-muted-foreground" />
                {module}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {grantedCount} of {items.length}
              </span>
            </div>
            <div className="space-y-0.5">
              {items.map((item) => {
                const allowed = granted.includes(item.key);
                return (
                  <div
                    key={item.key}
                    className="flex h-5 items-center gap-2 rounded-md px-2"
                  >
                    {allowed ? (
                      <Check className="size-3 text-success" />
                    ) : (
                      <Minus className="size-3 text-neutral-400" />
                    )}
                    <span
                      className={cn(
                        "flex-1 truncate text-[10px]",
                        allowed ? "text-neutral-700" : "text-muted-foreground"
                      )}
                    >
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "text-[10px]",
                        allowed ? "text-success" : "text-muted-foreground"
                      )}
                    >
                      {allowed ? "Granted" : "Not granted"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PermissionGroupsEdit({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle?: (id: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      {moduleNames.map((module) => {
        const items = catalogEntries.filter((entry) => entry.module === module);
        const count = items.filter((item) => selected.includes(item.key)).length;
        const Icon = moduleIcon[module] ?? Activity;
        return (
          <div key={module} className="rounded-lg bg-muted/60 px-2.5 py-2">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12px] font-medium">
                <Icon className="size-3 text-muted-foreground" />
                {module}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {count} of {items.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {items.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-2 text-[10px] text-neutral-700"
                >
                  <span
                    className={cn(
                      "flex size-3.5 items-center justify-center rounded-[3px] border",
                      selected.includes(item.key)
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                        : "border-border bg-card"
                    )}
                  >
                    {selected.includes(item.key) ? <Check className="size-2.5" /> : null}
                  </span>
                  <span className="truncate">{item.label}</span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={selected.includes(item.key)}
                    onChange={() => onToggle?.(item.key)}
                  />
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MemberRow({
  member,
  compact,
}: {
  member: {
    id: string;
    name: string;
    email: string;
    initials: string;
    status: "Active" | "Invited";
    mfa: boolean;
  };
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 border-b border-border-subtle px-4 last:border-0",
        compact ? "h-[42px]" : "h-12 px-4"
      )}
    >
      <StarterAvatar initials={member.initials} size={compact ? 24 : 28} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[12px] font-medium">{member.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">{member.email}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <Pill tone={member.status === "Active" ? "success" : "warning"}>
          {member.status}
        </Pill>
        {!compact ? (
          <Pill tone="neutral">{member.mfa ? "MFA on" : "MFA off"}</Pill>
        ) : null}
      </div>
    </div>
  );
}

export function PermissionModuleHead({
  module,
  compact = false,
}: {
  module: string;
  compact?: boolean;
}) {
  const Icon = moduleIcon[module] ?? Activity;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-4 text-[11px] font-medium",
        compact ? "h-[26px]" : "h-[33px]"
      )}
    >
      <Icon className="size-3 text-muted-foreground" />
      {module}
    </div>
  );
}

