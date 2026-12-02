"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  KeyRound,
  LayoutGrid,
  List,
  Mail,
  RotateCcw,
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
import { inviteMember, revokeInvite, sendResetLink, setAdminStatus } from "./actions";
import { assignRoleAction } from "@/access-control/actions";
import type { AdminRow, AdminStatus } from "@/modules/starter/data";
import { cn } from "@/lib/utils";

const statusTone: Record<AdminStatus, StatusTone> = {
  active: "success",
  invited: "warning",
  suspended: "danger",
  archived: "neutral",
};

const statusLabel: Record<AdminStatus, string> = {
  active: "Active",
  invited: "Invited",
  suspended: "Suspended",
  archived: "Archived",
};

export type AdminActivityRow = {
  id: string;
  when: string;
  actor: string;
  initials: string;
  event: string;
  reference: string;
};

type CanManage = {
  invite: boolean;
  reset: boolean;
  archive: boolean;
  assign: boolean;
};

function AdminActions({
  admin,
  canManage,
  onView,
  onReset,
  onArchive,
  onRevoke,
}: {
  admin: AdminRow;
  canManage: CanManage;
  onView: () => void;
  onReset: () => void;
  onArchive: () => void;
  onRevoke: () => void;
}) {
  if (admin.status === "invited") {
    return (
      <>
        <IconBtn label="View invited admin" icon={Eye} onClick={onView} />
        {canManage.invite ? (
          <IconBtn label="Revoke invite" icon={X} onClick={onRevoke} />
        ) : null}
      </>
    );
  }

  return (
    <>
      <IconBtn label="View admin" icon={Eye} onClick={onView} />
      {canManage.reset && admin.status === "active" ? (
        <IconBtn label="Send reset link" icon={KeyRound} onClick={onReset} />
      ) : null}
      {canManage.archive ? (
        <IconBtn
          label={admin.status === "archived" ? "Restore admin" : "Archive admin"}
          icon={admin.status === "archived" ? RotateCcw : Archive}
          onClick={onArchive}
        />
      ) : null}
    </>
  );
}

function AdminsTable({
  rows,
  canManage,
  onView,
  onReset,
  onArchive,
  onRevoke,
}: {
  rows: AdminRow[];
  canManage: CanManage;
  onView: (admin: AdminRow) => void;
  onReset: (admin: AdminRow) => void;
  onArchive: (admin: AdminRow) => void;
  onRevoke: (admin: AdminRow) => void;
}) {
  return (
    <Panel className="overflow-hidden table-reveal" radius={10}>
      <div className="flex h-7 items-center gap-2.5 border-b border-border bg-neutral-50 px-3 text-[10px] font-medium tracking-wider text-muted-foreground uppercase dark:bg-neutral-900">
        <span className="w-[240px] shrink-0 min-[1600px]:w-[32%]">Member</span>
        <span className="w-[100px] shrink-0 min-[1600px]:w-[14%]">Role</span>
        <span className="w-[104px] shrink-0 min-[1600px]:w-[14%]">Status</span>
        <span className="w-[86px] shrink-0 min-[1600px]:w-[10%]">MFA</span>
        <span className="w-[128px] shrink-0 min-[1600px]:w-[20%]">Last active</span>
        <span className="flex-1 min-[1600px]:hidden" />
        <span className="w-[78px] shrink-0 min-[1600px]:w-[10%]">Actions</span>
      </div>
      {rows.map((admin) => (
        <div
          key={admin.id}
          className="flex h-11 items-center gap-2.5 border-b border-border-subtle px-3 last:border-0 hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
        >
          <div className="flex w-[240px] shrink-0 items-center gap-2 min-[1600px]:w-[32%]">
            <StarterAvatar initials={admin.initials} size={24} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px]">{admin.name}</p>
              <p className="truncate text-[12px] text-muted-foreground">{admin.email}</p>
            </div>
          </div>
          <div className="w-[100px] shrink-0 min-[1600px]:w-[14%]">
            <StatusBadge tone="neutral">{admin.role}</StatusBadge>
          </div>
          <div className="w-[104px] shrink-0 min-[1600px]:w-[14%]">
            <StatusBadge tone={statusTone[admin.status]}>
              {statusLabel[admin.status]}
            </StatusBadge>
          </div>
          <div className="flex w-[86px] shrink-0 items-center gap-1.5 text-[12px] text-muted-foreground min-[1600px]:w-[10%]">
            {admin.mfa ? (
              <>
                <ShieldCheck className="size-3 text-success" />
                On
              </>
            ) : (
              "Off"
            )}
          </div>
          <span className="w-[128px] shrink-0 truncate text-[12px] text-muted-foreground min-[1600px]:w-[20%]">
            {admin.lastActive}
          </span>
          <span className="flex-1 min-[1600px]:hidden" />
          <div className="flex w-[70px] shrink-0 items-center gap-0.5 min-[1600px]:w-[10%]">
            <AdminActions
              admin={admin}
              canManage={canManage}
              onView={() => onView(admin)}
              onReset={() => onReset(admin)}
              onArchive={() => onArchive(admin)}
              onRevoke={() => onRevoke(admin)}
            />
          </div>
        </div>
      ))}
    </Panel>
  );
}

function AdminsGrid({
  rows,
  canManage,
  onView,
  onReset,
  onArchive,
  onRevoke,
}: {
  rows: AdminRow[];
  canManage: CanManage;
  onView: (admin: AdminRow) => void;
  onReset: (admin: AdminRow) => void;
  onArchive: (admin: AdminRow) => void;
  onRevoke: (admin: AdminRow) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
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
            <Btn
              variant="outline"
              height={26}
              radius={6}
              className="flex-1 gap-1"
              onClick={() => onView(admin)}
            >
              <Eye className="size-3" />
              View
            </Btn>
            {admin.status === "invited" ? (
              <Btn
                variant="outline"
                height={26}
                radius={6}
                className="flex-1 gap-1"
                onClick={() => onRevoke(admin)}
                disabled={!canManage.invite}
              >
                <X className="size-3" />
                Revoke
              </Btn>
            ) : (
              <Btn
                variant="outline"
                height={26}
                radius={6}
                className="flex-1 gap-1"
                onClick={() => onReset(admin)}
                disabled={!canManage.reset || admin.status !== "active"}
              >
                <KeyRound className="size-3" />
                Reset
              </Btn>
            )}
            <IconBtn
              label={admin.status === "archived" ? "Restore admin" : "Archive admin"}
              icon={admin.status === "archived" ? RotateCcw : Archive}
              size={26}
              onClick={() => onArchive(admin)}
            />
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
                They&apos;ll get an email to set a password and join the console.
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

function AdminViewDialog({
  admin,
  roles,
  canManage,
  onOpenChange,
}: {
  admin: AdminRow | null;
  roles: { id: string; name: string }[];
  canManage: CanManage;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [roleId, setRoleId] = React.useState(admin?.roleId ?? "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRoleId(admin?.roleId ?? "");
    setError(null);
  }, [admin]);

  async function saveRole() {
    if (!admin || !roleId || roleId === admin.roleId) return;
    setBusy(true);
    const result = await assignRoleAction(admin.id, roleId);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast("Role updated");
    onOpenChange(false);
    router.refresh();
  }

  async function resetPassword() {
    if (!admin) return;
    setBusy(true);
    const result = await sendResetLink(admin.id);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast("Reset link sent");
  }

  async function toggleArchive() {
    if (!admin) return;
    if (admin.status !== "archived" && !window.confirm(`Archive ${admin.name}?`)) return;
    setBusy(true);
    const result = await setAdminStatus(
      admin.id,
      admin.status === "archived" ? "active" : "archived"
    );
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(admin.status === "archived" ? "Admin restored" : "Admin archived");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={Boolean(admin)} onOpenChange={onOpenChange}>
      <DialogContent className="w-[440px] max-w-[calc(100vw-2rem)] gap-4 rounded-xl p-5 sm:max-w-[440px]">
        <DialogTitle className="sr-only">Admin details</DialogTitle>
        {admin ? (
          <>
            <div className="flex items-center gap-3">
              <StarterAvatar initials={admin.initials} size={42} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-medium">{admin.name}</p>
                <p className="truncate text-[12px] text-muted-foreground">{admin.email}</p>
              </div>
              <StatusBadge tone={statusTone[admin.status]}>
                {statusLabel[admin.status]}
              </StatusBadge>
            </div>
            <div className="h-px bg-border" />
            <dl className="grid grid-cols-2 gap-3 text-[12px]">
              <div className="space-y-1">
                <dt className="text-muted-foreground">Role</dt>
                <dd>{admin.role}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">MFA</dt>
                <dd>{admin.mfa ? "Enabled" : "Not enabled"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Last active</dt>
                <dd>{admin.lastActive}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Mobile</dt>
                <dd>{admin.phone ?? "Not set"}</dd>
              </div>
            </dl>
            {admin.status !== "invited" && canManage.assign ? (
              <div className="space-y-1.5">
                <LabelRow label="Assign role" />
                <select
                  value={roleId}
                  onChange={(event) => setRoleId(event.target.value)}
                  className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {error ? (
              <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
                {error}
              </p>
            ) : null}
            <div className="h-px bg-border" />
            <div className="flex flex-wrap items-center gap-2">
              {admin.status !== "invited" && canManage.reset && admin.status === "active" ? (
                <Btn variant="outline" height={30} onClick={resetPassword} disabled={busy}>
                  <KeyRound className="size-3" />
                  Send reset
                </Btn>
              ) : null}
              {admin.status !== "invited" && canManage.archive ? (
                <Btn variant="outline" height={30} onClick={toggleArchive} disabled={busy}>
                  <Archive className="size-3" />
                  {admin.status === "archived" ? "Restore" : "Archive"}
                </Btn>
              ) : null}
              <div className="flex-1" />
              <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
                Close
              </Btn>
              {admin.status !== "invited" && canManage.assign ? (
                <Btn
                  variant="primary"
                  height={30}
                  onClick={saveRole}
                  disabled={busy || !roleId || roleId === admin.roleId}
                >
                  Save role
                </Btn>
              ) : null}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminsView({
  admins,
  roles,
  activity,
  canManage,
  counts,
}: {
  admins: AdminRow[];
  roles: { id: string; name: string }[];
  activity: AdminActivityRow[];
  canManage: CanManage;
  counts: {
    all: number;
    active: number;
    invited: number;
    suspended: number;
    archived: number;
  };
}) {
  const router = useRouter();
  const [view, setView] = React.useState<"list" | "grid">("list");
  const [tab, setTab] = React.useState("admins");
  const [status, setStatus] = React.useState("all");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState("name");
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [filterDraftRole, setFilterDraftRole] = React.useState("all");
  const [filterDraftStatus, setFilterDraftStatus] = React.useState("all");
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<AdminRow | null>(null);
  const [page, setPage] = React.useState(1);
  const pageSize = view === "list" ? 8 : 10;

  const rows = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = admins
      .filter((admin) => (status === "all" ? true : admin.status === status))
      .filter((admin) => (roleFilter === "all" ? true : admin.roleId === roleFilter))
      .filter(
        (admin) =>
          !term ||
          admin.name.toLowerCase().includes(term) ||
          admin.email.toLowerCase().includes(term)
      );

    return filtered.sort((a, b) => {
      if (sort === "newest") return (b.createdAt ?? 0) - (a.createdAt ?? 0);
      if (sort === "role") return a.role.localeCompare(b.role);
      if (sort === "last") return b.lastActive.localeCompare(a.lastActive);
      return a.name.localeCompare(b.name);
    });
  }, [admins, query, roleFilter, sort, status]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  React.useEffect(() => {
    setPage(1);
  }, [query, roleFilter, status, view]);

  async function reset(admin: AdminRow) {
    if (!admin.id) return;
    const result = await sendResetLink(admin.id);
    if (result.error) toast.error(result.error);
    else toast("Reset link sent");
  }

  async function archive(admin: AdminRow) {
    if (admin.status !== "archived" && !window.confirm(`Archive ${admin.name}?`)) return;
    const result = await setAdminStatus(
      admin.id,
      admin.status === "archived" ? "active" : "archived"
    );
    if (result.error) toast.error(result.error);
    else {
      toast(admin.status === "archived" ? "Admin restored" : "Admin archived");
      router.refresh();
    }
  }

  async function revoke(admin: AdminRow) {
    if (!admin.pendingInviteId) return;
    if (!window.confirm(`Revoke the invite for ${admin.email}?`)) return;
    const result = await revokeInvite(admin.pendingInviteId);
    if (result.error) toast.error(result.error);
    else {
      toast("Invite revoked");
      router.refresh();
    }
  }

  function openAdmin(admin: AdminRow) {
    if (admin.pendingInviteId) {
      setSelected(admin);
      return;
    }
    router.push(`/admins/${admin.id}`);
  }

  return (
    <ConsoleShell
      variant="status"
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
          canManage.invite ? (
            <Btn variant="primary" height={30} onClick={() => setInviteOpen(true)}>
              <UserPlus className="size-3" />
              Invite a member
            </Btn>
          ) : null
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
          {activity.length === 0 ? (
            <p className="px-4 py-6 text-[12px] text-muted-foreground">No activity recorded yet.</p>
          ) : (
            activity.map((event) => (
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
                <span className="w-[180px] truncate text-muted-foreground">
                  {event.reference}
                </span>
              </div>
            ))
          )}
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
                className={cn(
                  "flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11px]",
                  status === "archived"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                )}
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
            <Btn
              variant="outline"
              height={30}
              className="gap-1.5"
              onClick={() => {
                setFilterDraftRole(roleFilter);
                setFilterDraftStatus(status);
                setFiltersOpen(true);
              }}
            >
              <SlidersHorizontal className="size-3" />
              Filters
              {roleFilter !== "all" || status !== "all" ? (
                <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-neutral-900 text-[9px] text-white dark:bg-neutral-100 dark:text-neutral-900">
                  1
                </span>
              ) : null}
            </Btn>
            <label className="flex h-[29px] items-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5 text-[12px]">
              <ArrowUpDown className="size-3 text-muted-foreground" />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-full bg-transparent text-[12px] outline-none"
                aria-label="Sort admins"
              >
                <option value="name">Sort: Name</option>
                <option value="newest">Sort: Newest</option>
                <option value="role">Sort: Role</option>
                <option value="last">Sort: Last active</option>
              </select>
            </label>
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

          {visible.length === 0 ? (
            <Panel className="p-6 text-[12px] text-muted-foreground">
              No admins match this view.
            </Panel>
          ) : view === "list" ? (
            <AdminsTable
              rows={visible}
              canManage={canManage}
              onView={openAdmin}
              onReset={reset}
              onArchive={archive}
              onRevoke={revoke}
            />
          ) : (
            <AdminsGrid
              rows={visible}
              canManage={canManage}
              onView={openAdmin}
              onReset={reset}
              onArchive={archive}
              onRevoke={revoke}
            />
          )}

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Showing {rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, rows.length)} of {rows.length} admins
            </span>
            <div className="flex items-center gap-1">
              <Btn
                variant="outline"
                height={26}
                radius={6}
                className="px-2 text-[10px]"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="size-3" />
                Previous
              </Btn>
              {Array.from({ length: pageCount }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    className={cn(
                      "flex size-[26px] items-center justify-center rounded-md text-[10px]",
                      pageNumber === currentPage
                        ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {pageNumber}
                  </button>
                );
              })}
              <Btn
                variant="outline"
                height={26}
                radius={6}
                className="px-2 text-[10px]"
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                disabled={currentPage >= pageCount}
              >
                Next
                <ChevronRight className="size-3" />
              </Btn>
            </div>
          </div>
        </>
      )}

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} roles={roles} />
      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
        <DialogContent className="w-[420px] max-w-[calc(100vw-2rem)] gap-4 rounded-xl p-5 sm:max-w-[420px]">
          <DialogTitle>Filters</DialogTitle>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <LabelRow label="Role" />
              <select
                value={filterDraftRole}
                onChange={(event) => setFilterDraftRole(event.target.value)}
                className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px]"
              >
                <option value="all">All roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <LabelRow label="Status" />
              <select
                value={filterDraftStatus}
                onChange={(event) => setFilterDraftStatus(event.target.value)}
                className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px]"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="invited">Invited</option>
                <option value="suspended">Suspended</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Btn
              variant="outline"
              height={30}
              onClick={() => {
                setFilterDraftRole("all");
                setFilterDraftStatus("all");
              }}
            >
              Reset
            </Btn>
            <Btn variant="outline" height={30} onClick={() => setFiltersOpen(false)}>
              Cancel
            </Btn>
            <Btn
              variant="primary"
              height={30}
              onClick={() => {
                setRoleFilter(filterDraftRole);
                setStatus(filterDraftStatus);
                setFiltersOpen(false);
              }}
            >
              Apply filters
            </Btn>
          </div>
        </DialogContent>
      </Dialog>
      <AdminViewDialog
        admin={selected}
        roles={roles}
        canManage={canManage}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </ConsoleShell>
  );
}
