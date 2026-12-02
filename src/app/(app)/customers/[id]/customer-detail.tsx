"use client";

import * as React from "react";
import Link from "next/link";
import { Archive, Pencil } from "lucide-react";
import { toast } from "sonner";
import { DetailSplit, DetailTemplate } from "@/components/patterns/templates/detail-template";
import { Panel } from "@/components/patterns/data/panel";
import { StatStrip } from "@/components/patterns/data/stat-card";
import { ActivityFeed } from "@/components/patterns/data/activity-feed";
import { DataTable, type Column } from "@/components/patterns/data/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  customerActivity,
  customerProjects,
} from "@/modules/customers/data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { customerStatusLabel, customerStatusTone, type Customer } from "@/modules/customers/types";

type LogRow = {
  id: string;
  when: string;
  actor: string;
  initials: string;
  event: string;
  reference: string;
};

const logRows: LogRow[] = [
  {
    id: "1",
    when: "Jun 18, 09:41",
    actor: "June Lee",
    initials: "JL",
    event: "Signed in from a new device",
    reference: "Chrome · macOS",
  },
  {
    id: "2",
    when: "Jun 17, 16:02",
    actor: "Mia Silva",
    initials: "MS",
    event: "Upgraded the account to Enterprise",
    reference: "acct_1P4xZ2",
  },
  {
    id: "3",
    when: "Jun 14, 11:20",
    actor: "System",
    initials: "SY",
    event: "Invoice #1042 paid - $1,240",
    reference: "inv_1042",
  },
  {
    id: "4",
    when: "Jun 12, 08:55",
    actor: "Owen Park",
    initials: "OP",
    event: "Enabled SSO for the workspace",
    reference: "settings/sso",
  },
];

const logColumns: Column<LogRow>[] = [
  {
    key: "when",
    header: "When",
    cell: (row) => <span className="tabular text-xs text-muted-foreground">{row.when}</span>,
  },
  {
    key: "actor",
    header: "Actor",
    cell: (row) => (
      <span className="flex items-center gap-1.5 text-xs">
        <span className="flex size-[18px] items-center justify-center rounded-full bg-muted text-[8px] font-medium text-muted-foreground">
          {row.initials}
        </span>
        {row.actor}
      </span>
    ),
  },
  {
    key: "event",
    header: "Event",
    cell: (row) => <span className="text-xs">{row.event}</span>,
  },
  {
    key: "reference",
    header: "Reference",
    cell: (row) => <span className="text-xs text-muted-foreground">{row.reference}</span>,
  },
];

const fields = (customer: Customer) => [
  { label: "Full name", value: customer.name },
  { label: "Email", value: customer.email },
  { label: "Company", value: customer.company },
  { label: "Plan", value: customer.plan },
  { label: "Billing account", value: customer.billingAccount },
  { label: "Customer ID", value: customer.id },
];

export function CustomerDetail({ customer }: { customer: Customer }) {
  const [tab, setTab] = React.useState("information");
  const [current, setCurrent] = React.useState(customer);
  const [editOpen, setEditOpen] = React.useState(false);
  const [draft, setDraft] = React.useState({
    name: customer.name,
    email: customer.email,
    company: customer.company,
    plan: customer.plan,
  });

  function openEdit() {
    setDraft({
      name: current.name,
      email: current.email,
      company: current.company,
      plan: current.plan,
    });
    setEditOpen(true);
  }

  function saveEdit() {
    if (!draft.name.trim() || !draft.email.trim()) return;
    setCurrent({
      ...current,
      name: draft.name.trim(),
      email: draft.email.trim(),
      company: draft.company.trim(),
      plan: draft.plan,
    });
    setEditOpen(false);
    toast("Customer updated");
  }

  function archive() {
    if (!window.confirm(`Archive ${current.name}?`)) return;
    setCurrent({ ...current, status: "archived" });
    toast("Customer archived");
  }

  return (
    <>
      <DetailTemplate
      header={{
        name: current.name,
        initials: current.initials,
        status: {
          label: customerStatusLabel[current.status],
          tone: customerStatusTone[current.status],
        },
        subtitle: `${current.email} · ${current.plan} · Customer since ${current.since}`,
        actions: (
          <>
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1.5"
              onClick={archive}
              disabled={current.status === "archived"}
            >
              <Archive className="size-3" />
              {current.status === "archived" ? "Archived" : "Archive"}
            </Button>
            <Button size="sm" className="h-7 gap-1.5" onClick={openEdit}>
              <Pencil className="size-3" />
              Edit customer
            </Button>
          </>
        ),
      }}
      tabs={{
        items: [
          { value: "information", label: "Information" },
          { value: "activity", label: "Activity Log" },
        ],
        value: tab,
        onChange: setTab,
      }}
    >
      {tab === "information" ? (
        <>
          <StatStrip
            items={[
              { label: "Total spend", value: current.spend, note: "Lifetime, all invoices" },
              { label: "Projects", value: current.projects, note: `${current.projects} active` },
              { label: "Seats", value: current.seats, note: "of 30 used" },
              { label: "Last active", value: current.lastActive, note: "Jun 18, 2024 · 09:41" },
            ]}
          />

          <DetailSplit
            aside={
              <>
                <Panel title="Recent activity">
                  <ActivityFeed items={customerActivity} />
                </Panel>
                <Panel title="Notes">
                  <p className="text-[11px] leading-5 text-muted-foreground">
                    Renewal call booked for Jul 2. Wants SSO enabled before the next
                    billing cycle.
                  </p>
                </Panel>
              </>
            }
          >
            <Panel title="Details">
              <dl className="divide-y divide-border-subtle">
                {fields(current).map((field) => (
                  <div
                    key={field.label}
                    className="flex items-center justify-between gap-4 py-2"
                  >
                    <dt className="text-[11px] text-muted-foreground">{field.label}</dt>
                    <dd className="truncate text-xs text-foreground">{field.value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="Projects" action={<Link href="/projects" className="text-[11px] font-medium text-brand">View all</Link>} flush>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-y border-border-subtle bg-neutral-50/60 dark:bg-neutral-900/40">
                    <th className="px-5 py-2 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                      Project
                    </th>
                    <th className="px-3 py-2 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                      Status
                    </th>
                    <th className="px-5 py-2 text-right text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                      Opened
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customerProjects.map((project) => (
                    <tr key={project.name} className="border-b border-border-subtle last:border-0">
                      <td className="px-5 py-2.5 text-xs">{project.name}</td>
                      <td className="px-3 py-2.5">
                        <StatusBadge
                          tone={
                            project.status === "Active"
                              ? "success"
                              : project.status === "Pending"
                                ? "warning"
                                : "neutral"
                          }
                        >
                          {project.status}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-2.5 text-right text-[11px] text-muted-foreground">
                        {project.opened}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </DetailSplit>
        </>
      ) : (
        <DataTable
          data={logRows}
          columns={logColumns}
          getRowId={(row) => row.id}
          empty={{ title: "No activity recorded" }}
        />
      )}
      </DetailTemplate>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="w-[460px] max-w-[calc(100vw-2rem)] sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Edit customer</DialogTitle>
            <DialogDescription>Update the customer record shown on this page.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            {[
              { key: "name" as const, label: "Full name" },
              { key: "email" as const, label: "Email" },
              { key: "company" as const, label: "Company" },
            ].map((field) => (
              <label key={field.key} className="block space-y-1 text-[11px] font-medium">
                {field.label}
                <input
                  value={draft[field.key]}
                  onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
                  className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs font-normal outline-none focus:border-ring"
                />
              </label>
            ))}
            <label className="block space-y-1 text-[11px] font-medium">
              Plan
              <select
                value={draft.plan}
                onChange={(event) =>
                  setDraft({ ...draft, plan: event.target.value as Customer["plan"] })
                }
                className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs font-normal outline-none focus:border-ring"
              >
                {(["Enterprise", "Team", "Pro", "Starter", "Free"] as Customer["plan"][]).map(
                  (plan) => (
                    <option key={plan} value={plan}>
                      {plan}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveEdit}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
