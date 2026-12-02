"use client";

import * as React from "react";
import {
  Archive,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  KeyRound,
  LayoutGrid,
  List,
  Mail,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ConsoleShell } from "@/components/starter/console-shell";
import {
  Btn,
  IconBtn,
  LabelRow,
  PageTitle,
  Panel,
  StarterAvatar,
} from "@/components/starter/ui";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { inviteMember } from "./actions";
import {
  activityEvents,
  type AdminRow,
  type AdminStatus,
} from "@/modules/starter/data";
import { cn } from "@/lib/utils";

const statusTone: Record<AdminStatus, StatusTone> = {
  active: "success",
  invited: "warning",
  suspended: "danger",
};

const statusLabel: Record<AdminStatus, string> = {
  active: "Active",
  invited: "Invited",
  suspended: "Suspended",
};

function AdminActions() {
  return (
    <>
      <IconBtn label="View admin" icon={Eye} />
      <IconBtn label="Send reset link" icon={KeyRound} />
      <IconBtn label="Archive admin" icon={Archive} />
    </>
  );
}

function AdminsTable({ rows }: { rows: AdminRow[] }) {
  return (
    <Panel className="overflow-hidden" radius={10}>
      <div className="flex h-7 items-center gap-2.5 border-b border-border bg-neutral-50 px-3 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
        <span className="w-[240px] shrink-0">Member</span>
        <span className="w-[100px] shrink-0">Role</span>
        <span className="w-[104px] shrink-0">Status</span>
        <span className="w-[86px] shrink-0">MFA</span>
        <span className="w-[128px] shrink-0">Last active</span>
        <span className="flex-1" />
        <span className="w-[78px] shrink-0">Actions</span>
      </div>
      {rows.map((admin) => (
        <div
          key={admin.id}
          className="flex h-11 items-center gap-2.5 border-b border-border-subtle px-3 last:border-0 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
        >
          <div className="flex w-[240px] shrink-0 items-center gap-2">
            <StarterAvatar initials={admin.initials} size={24} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px]">{admin.name}</p>
              <p className="truncate text-[12px] text-muted-foreground">{admin.email}</p>
            </div>
          </div>
          <div className="w-[100px] shrink-0">
            <StatusBadge tone="neutral">{admin.role}</StatusBadge>
          </div>
          <div className="w-[104px] shrink-0">
            <StatusBadge tone={statusTone[admin.status]}>
              {statusLabel[admin.status]}
            </StatusBadge>
          </div>
          <div className="flex w-[86px] shrink-0 items-center gap-1.5 text-[12px] text-muted-foreground">
            {admin.mfa ? (
              <>
                <ShieldCheck className="size-3 text-success" />
                On
              </>
            ) : (
              "Off"
            )}
          </div>
          <span className="w-[128px] shrink-0 truncate text-[12px] text-muted-foreground">
            {admin.lastActive}
          </span>
          <span className="flex-1" />
          <div className="flex w-[70px] shrink-0 items-center gap-0.5">
            <AdminActions />
          </div>
        </div>
      ))}
    </Panel>
  );
}

function AdminsGrid({ rows }: { rows: AdminRow[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {rows.map((admin) => (
        <Panel key={admin.id} className="space-y-2.5 p-3" radius={10}>
          <div className="flex items-center gap-2">
            <StarterAvatar initials={admin.initials} size={32} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px]">{admin.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{admin.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <StatusBadge tone="neutral">{admin.role}</StatusBadge>
            <StatusBadge tone={statusTone[admin.status]}>
              {statusLabel[admin.status]}
            </StatusBadge>
          </div>
          <div className="h-px bg-border-subtle" />
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck
              className={cn("size-3", admin.mfa ? "text-success" : "text-neutral-400")}
            />
            <span className="flex-1">MFA {admin.mfa ? "on" : "off"}</span>
            <span>{admin.lastActive}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Btn variant="outline" height={26} radius={6} className="flex-1 gap-1">
              <Eye className="size-3" />
              View
            </Btn>
            <Btn variant="outline" height={26} radius={6} className="flex-1 gap-1">
              <KeyRound className="size-3" />
              Reset
            </Btn>
            <IconBtn label="Archive admin" icon={Archive} size={26} />
          </div>
        </Panel>
      ))}
    </div>
  );
}

function InviteDialog({
  open,
  onOpenChange,
  roles,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: { id: string; name: string }[];
}) {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [sending, setSending] = React.useState(false);

  async function submit() {
    const form = formRef.current;
    if (!form) return;
    setSending(true);
    const result = await inviteMember(new FormData(form));
    setSending(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    onOpenChange(false);
    toast("Invitation sent");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-[460px] max-w-[calc(100vw-2rem)] gap-3.5 rounded-xl p-[18px] sm:max-w-[460px]"
      >
        <DialogTitle className="sr-only">Invite a member</DialogTitle>
        <form ref={formRef} className="contents">
        <div className="flex items-start gap-2.5">
          <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-muted text-neutral-600">
            <UserPlus className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-medium">Invite a member</p>
            <p className="text-[12px] text-muted-foreground">
              They’ll get an email to set a password and join the console.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
        <div className="h-px bg-border" />

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <LabelRow label="First name" required />
            <input
              name="firstName"
              placeholder="First name"
              className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[11px] outline-none focus:border-ring"
            />
          </div>
          <div className="space-y-1.5">
            <LabelRow label="Last name" required />
            <input
              name="lastName"
              placeholder="Last name"
              className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[11px] outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <LabelRow label="Work email" required />
            <div className="flex h-8 items-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5">
              <Mail className="size-3 text-muted-foreground" />
              <input
                name="email"
                placeholder="name@company.com"
                className="h-full w-full bg-transparent text-[11px] outline-none"
              />
            </div>
            <p className="text-[10px] text-muted-foreground">Invitations are valid for 7 days.</p>
          </div>
          <div className="space-y-1.5">
            <LabelRow label="Mobile number" />
            <input
              name="mobile"
              placeholder="+1 (415) 555-0134"
              className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[11px] outline-none focus:border-ring"
            />
            <p className="text-[10px] text-muted-foreground">Optional · used for MFA codes</p>
          </div>
          <div className="space-y-1.5">
            <LabelRow label="Role" required />
            <select
              name="roleId"
              defaultValue={roles.find((role) => role.name === "Admin")?.id ?? roles[0]?.id}
              className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[11px] outline-none focus:border-ring"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-muted-foreground">
              Permissions come from the selected role.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-[7px] bg-muted px-2.5 py-2.5 text-[11px] leading-4 text-neutral-600 dark:text-neutral-300">
          <ShieldCheck className="mt-px size-3 shrink-0" />
          After they set a password, every sign-in needs a one-time code emailed to them.
        </div>

        <div className="h-px bg-border" />
        <div className="flex items-center justify-end gap-1.5">
          <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            height={30}
            className="gap-1.5"
            onClick={submit}
            disabled={sending}
          >
            <UserPlus className="size-3" />
            {sending ? "Sending…" : "Send invite"}
          </Btn>
        </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminsView({
  admins,
  roles,
  counts,
}: {
  admins: AdminRow[];
  roles: { id: string; name: string }[];
  counts: { all: number; active: number; invited: number; suspended: number };
}) {
  const [view, setView] = React.useState<"list" | "grid">("list");
  const [tab, setTab] = React.useState("admins");
  const [status, setStatus] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [inviteOpen, setInviteOpen] = React.useState(false);

  const rows = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    return admins
      .slice(0, view === "list" ? 5 : 6)
      .filter((admin) => (status === "all" ? true : admin.status === status))
      .filter(
        (admin) =>
          !term ||
          admin.name.toLowerCase().includes(term) ||
          admin.email.toLowerCase().includes(term)
      );
  }, [admins, query, status, view]);

  return (
    <ConsoleShell
      variant="account"
      active="admins"
      breadcrumbs={[{ label: "Access control" }, { label: "Admin" }]}
    >
      <PageTitle
        size={17}
        title="Admins"
        subtitle={
          view === "list"
            ? "People with access to this console — invite a member, send a reset link or archive access."
            : "Card grid of everyone with console access — same filters and actions as the list view."
        }
        actions={
          <Btn variant="primary" height={30} onClick={() => setInviteOpen(true)}>
            <UserPlus className="size-3" />
            Invite a member
          </Btn>
        }
      />

      <div className="flex items-center gap-5 border-b border-border">
        {[
          { id: "admins", label: "Admins", icon: Shield },
          { id: "activity", label: "Activity Logs", icon: History },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "relative -mb-px flex h-7 items-center gap-1.5 text-[13px] font-medium",
              tab === item.id ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <item.icon className="size-3" />
            {item.label}
            <span
              className={cn(
                "absolute inset-x-0 -bottom-px h-0.5 rounded-full",
                tab === item.id ? "bg-foreground" : "bg-transparent"
              )}
            />
          </button>
        ))}
      </div>

      {tab === "activity" ? (
        <Panel className="overflow-hidden" radius={10}>
          <div className="flex h-7 items-center border-b border-border bg-neutral-50 px-4 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
            <span className="w-[140px]">When</span>
            <span className="w-[260px]">Actor</span>
            <span className="flex-1">Event</span>
            <span className="w-[180px]">Reference</span>
          </div>
          {activityEvents.map((event) => (
            <div
              key={event.id}
              className="flex h-[34px] items-center border-b border-border-subtle px-4 text-[12px] last:border-0"
            >
              <span className="w-[140px] text-muted-foreground">{event.when}</span>
              <span className="flex w-[260px] items-center gap-1.5">
                <StarterAvatar initials={event.initials} size={18} />
                {event.actor}
              </span>
              <span className="flex-1">{event.event}</span>
              <span className="w-[180px] text-muted-foreground">{event.reference}</span>
            </div>
          ))}
        </Panel>
      ) : (
        <>
          <div className="flex h-7 items-center gap-2">
            <div className="flex h-7 items-center rounded-lg bg-muted p-0.5">
              {[
                { id: "all", label: "All", count: counts.all },
                { id: "active", label: "Active", count: counts.active },
                { id: "invited", label: "Invited", count: counts.invited },
                { id: "suspended", label: "Suspended", count: counts.suspended },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatus(item.id)}
                  className={cn(
                    "flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px]",
                    status === item.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground"
                  )}
                >
                  {item.label}
                  <span className="text-[10px] text-muted-foreground">{item.count}</span>
                </button>
              ))}
              <span className="mx-0.5 h-3.5 w-px bg-border" />
              <button
                type="button"
                onClick={() => setStatus("archived")}
                className="flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px] text-muted-foreground"
              >
                <Archive className="size-3" />
                Archived
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or email…"
                className="h-[30px] w-[240px] rounded-[7px] border border-border bg-card pr-2.5 pl-8 text-[12px] outline-none focus:border-ring"
              />
            </div>
            <Btn variant="outline" height={30} className="gap-1.5">
              <SlidersHorizontal className="size-3" />
              Filters
              <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-neutral-900 text-[9px] text-white dark:bg-neutral-100 dark:text-neutral-900">
                2
              </span>
            </Btn>
            <div className="flex h-[29px] items-center rounded-[7px] border border-border bg-card">
              <button type="button" className="flex h-full items-center gap-1.5 px-2.5 text-[12px]">
                <ArrowUpDown className="size-3 text-muted-foreground" />
                Sort: Newest
              </button>
              <span className="h-7 w-px bg-border" />
              <button type="button" className="flex h-full w-7 items-center justify-center">
                <ChevronDown className="size-3 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1" />
            <div className="flex h-7 items-center rounded-[7px] border border-border p-0.5">
              <button
                type="button"
                aria-label="List view"
                onClick={() => setView("list")}
                className={cn(
                  "flex size-6 items-center justify-center rounded-md",
                  view === "list" ? "bg-muted" : "text-muted-foreground"
                )}
              >
                <List className="size-3" />
              </button>
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setView("grid")}
                className={cn(
                  "flex size-6 items-center justify-center rounded-md",
                  view === "grid" ? "bg-muted" : "text-muted-foreground"
                )}
              >
                <LayoutGrid className="size-3" />
              </button>
            </div>
          </div>

          {view === "list" ? <AdminsTable rows={rows} /> : <AdminsGrid rows={rows} />}

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Showing 1–{rows.length || 0} of {counts.all} admins
            </span>
            <div className="flex items-center gap-1">
              <Btn variant="outline" height={26} radius={6} className="px-2 text-[10px]">
                <ChevronLeft className="size-3" />
                Previous
              </Btn>
              {[1, 2, 3].map((page) => (
                <button
                  key={page}
                  type="button"
                  className={cn(
                    "flex size-[26px] items-center justify-center rounded-md text-[10px]",
                    page === 1
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                      : "text-muted-foreground"
                  )}
                >
                  {page}
                </button>
              ))}
              <Btn variant="outline" height={26} radius={6} className="px-2 text-[10px]">
                Next
                <ChevronRight className="size-3" />
              </Btn>
            </div>
          </div>
        </>
      )}

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} roles={roles} />
    </ConsoleShell>
  );
}
