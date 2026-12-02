"use client";

import * as React from "react";
import { Archive, Download, Eye, Pencil, Plus, Upload } from "lucide-react";
import { IndexTemplate } from "@/components/patterns/templates/index-template";
import { GridCard } from "@/components/patterns/data/grid-card";
import type { Column } from "@/components/patterns/data/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { customerColumns, CustomerRowActions } from "@/modules/customers/columns";
import { customers, customerActivity } from "@/modules/customers/data";
import { downloadCsv } from "@/lib/csv";
import {
  customerStatusLabel,
  customerStatusTone,
  type Customer,
  type CustomerStatus,
} from "@/modules/customers/types";

type ActivityRow = (typeof customerActivity)[number];

const activityColumns: Column<ActivityRow>[] = [
  {
    key: "when",
    header: "When",
    cell: (row) => <span className="tabular text-xs text-muted-foreground">{row.time}</span>,
  },
  {
    key: "actor",
    header: "Actor",
    cell: (row) => (
      <span className="flex items-center gap-1.5 text-xs text-foreground">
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
    cell: (row) => <span className="text-xs text-foreground">{row.action}</span>,
  },
  {
    key: "ref",
    header: "Reference",
    cell: () => <span className="text-xs text-muted-foreground">-</span>,
  },
];

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "name", label: "Name A-Z" },
  { value: "plan", label: "Plan" },
];

const filterStatuses: CustomerStatus[] = ["active", "pending", "archived", "invited"];

const plans: Customer["plan"][] = ["Enterprise", "Team", "Pro", "Starter", "Free"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

type CustomerDraft = {
  name: string;
  email: string;
  company: string;
  plan: Customer["plan"];
  status: CustomerStatus;
};

const emptyDraft: CustomerDraft = {
  name: "",
  email: "",
  company: "",
  plan: "Pro",
  status: "active",
};

function CustomerFormDialog({
  open,
  customer,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  customer: Customer | null;
  onOpenChange: (open: boolean) => void;
  onSave: (draft: CustomerDraft, id?: string) => void;
}) {
  const [draft, setDraft] = React.useState<CustomerDraft>(emptyDraft);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    setDraft(
      customer
        ? {
            name: customer.name,
            email: customer.email,
            company: customer.company,
            plan: customer.plan,
            status: customer.status,
          }
        : emptyDraft
    );
  }, [open, customer]);

  function submit() {
    if (!draft.name.trim() || !draft.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email)) {
      setError("Enter a valid email address.");
      return;
    }
    onSave({ ...draft, name: draft.name.trim(), email: draft.email.trim() }, customer?.id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[460px] max-w-[calc(100vw-2rem)] sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit customer" : "Create customer"}</DialogTitle>
          <DialogDescription>
            {customer
              ? "Update the customer record. Changes apply to this reference list."
              : "Add a customer to the reference list. Fields map to the table columns."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <label className="block space-y-1 text-[11px] font-medium">
            Full name
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs font-normal outline-none focus:border-ring"
            />
          </label>
          <label className="block space-y-1 text-[11px] font-medium">
            Email
            <input
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs font-normal outline-none focus:border-ring"
            />
          </label>
          <label className="block space-y-1 text-[11px] font-medium">
            Company
            <input
              value={draft.company}
              onChange={(event) => setDraft({ ...draft, company: event.target.value })}
              className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs font-normal outline-none focus:border-ring"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-[11px] font-medium">
              Plan
              <select
                value={draft.plan}
                onChange={(event) =>
                  setDraft({ ...draft, plan: event.target.value as Customer["plan"] })
                }
                className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs font-normal outline-none focus:border-ring"
              >
                {plans.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-[11px] font-medium">
              Status
              <select
                value={draft.status}
                onChange={(event) =>
                  setDraft({ ...draft, status: event.target.value as CustomerStatus })
                }
                className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs font-normal outline-none focus:border-ring"
              >
                {filterStatuses.map((status) => (
                  <option key={status} value={status}>
                    {customerStatusLabel[status]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error ? (
            <p className="rounded-md bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={submit}>
            {customer ? "Save changes" : "Create customer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CustomerDetailDialog({
  customer,
  onOpenChange,
  onEdit,
  onArchive,
}: {
  customer: Customer | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (customer: Customer) => void;
  onArchive: (customer: Customer) => void;
}) {
  return (
    <Dialog open={Boolean(customer)} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] max-w-[calc(100vw-2rem)] sm:max-w-[480px]">
        <DialogTitle className="sr-only">Customer details</DialogTitle>
        {customer ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {customer.name}
                <StatusBadge tone={customerStatusTone[customer.status]}>
                  {customerStatusLabel[customer.status]}
                </StatusBadge>
              </DialogTitle>
              <DialogDescription>
                {customer.email} · {customer.plan} · Customer since {customer.since}
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-2 gap-3 py-2 text-xs">
              <div>
                <dt className="text-muted-foreground">Company</dt>
                <dd>{customer.company}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Billing account</dt>
                <dd>{customer.billingAccount}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Total spend</dt>
                <dd>{customer.spend}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Seats</dt>
                <dd>{customer.seats}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Projects</dt>
                <dd>{customer.projects}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last active</dt>
                <dd>{customer.lastActive}</dd>
              </div>
            </dl>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onArchive(customer)}
              >
                <Archive className="size-3" />
                Archive
              </Button>
              <Button size="sm" onClick={() => onEdit(customer)}>
                <Pencil className="size-3" />
                Edit customer
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function CustomersIndex() {
  const [tab, setTab] = React.useState("customers");
  const [status, setStatus] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState("newest");
  const [view, setView] = React.useState<"list" | "grid">("list");
  const [page, setPage] = React.useState(1);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [applied, setApplied] = React.useState<CustomerStatus[]>([]);
  const [draft, setDraft] = React.useState<CustomerStatus[]>([]);
  const [records, setRecords] = React.useState<Customer[]>(customers);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [detail, setDetail] = React.useState<Customer | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const isCustomers = tab === "customers";

  const counts = React.useMemo(
    () => ({
      all: records.length,
      active: records.filter((customer) => customer.status === "active").length,
      pending: records.filter((customer) => customer.status === "pending").length,
      archived: records.filter((customer) => customer.status === "archived").length,
    }),
    [records]
  );

  const filtered = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = records.filter((customer) => {
      const statusMatch =
        status !== "all"
          ? customer.status === status
          : applied.length > 0
            ? applied.includes(customer.status)
            : true;
      if (!statusMatch) return false;
      if (!term) return true;
      return (
        customer.name.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term) ||
        customer.company.toLowerCase().includes(term)
      );
    });

    const sorted = [...rows];
    if (sort === "newest") {
      sorted.sort((a, b) => new Date(b.since).getTime() - new Date(a.since).getTime());
    } else if (sort === "oldest") {
      sorted.sort((a, b) => new Date(a.since).getTime() - new Date(b.since).getTime());
    } else if (sort === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "plan") {
      sorted.sort((a, b) => a.plan.localeCompare(b.plan));
    }
    return sorted;
  }, [query, status, applied, sort, records]);

  const filteredActivity = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return customerActivity;
    return customerActivity.filter((row) =>
      `${row.actor} ${row.action}`.toLowerCase().includes(term)
    );
  }, [query]);

  const pageSize = 8;
  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openFilters = () => {
    setDraft(applied);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setApplied(draft);
    setFilterOpen(false);
    setPage(1);
  };

  const resetFilters = () => {
    setDraft([]);
    setApplied([]);
    setStatus("all");
    setPage(1);
  };

  function saveCustomer(draft: CustomerDraft, id?: string) {
    setNotice(null);
    if (id) {
      setRecords((current) =>
        current.map((customer) =>
          customer.id === id
            ? {
                ...customer,
                name: draft.name,
                email: draft.email,
                company: draft.company,
                plan: draft.plan,
                status: draft.status,
                initials: initials(draft.name),
              }
            : customer
        )
      );
      setNotice("Customer updated");
      return;
    }
    const now = new Date();
    const customer: Customer = {
      id: `customer_${now.getTime()}`,
      name: draft.name,
      email: draft.email,
      company: draft.company,
      plan: draft.plan,
      status: draft.status,
      initials: initials(draft.name),
      since: now.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      spend: "$0.00",
      projects: 0,
      seats: 1,
      lastActive: "Just now",
      billingAccount: `acct_${now.getTime().toString(36)}`,
    };
    setRecords((current) => [customer, ...current]);
    setNotice("Customer created");
  }

  function archiveCustomer(customer: Customer) {
    if (!window.confirm(`Archive ${customer.name}?`)) return;
    setRecords((current) =>
      current.map((item) =>
        item.id === customer.id ? { ...item, status: "archived" } : item
      )
    );
    setDetail(null);
    setNotice("Customer archived");
  }

  function archiveSelected() {
    if (!selectedIds.length) return;
    if (!window.confirm(`Archive ${selectedIds.length} selected customers?`)) return;
    setRecords((current) =>
      current.map((customer) =>
        selectedIds.includes(customer.id) ? { ...customer, status: "archived" } : customer
      )
    );
    setSelectedIds([]);
    setNotice("Selected customers archived");
  }

  function exportCustomers() {
    downloadCsv("customers.csv", [
      ["Name", "Email", "Company", "Status", "Plan", "Customer since", "Spend", "Seats", "Last active"],
      ...records.map((customer) => [
        customer.name,
        customer.email,
        customer.company,
        customerStatusLabel[customer.status],
        customer.plan,
        customer.since,
        customer.spend,
        customer.seats,
        customer.lastActive,
      ]),
    ]);
  }

  async function importCustomers(file: File) {
    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const start = /name/i.test(lines[0]) ? 1 : 0;
    const imported: Customer[] = [];
    for (const line of lines.slice(start)) {
      const [name, email, company, , plan, since] = line
        .split(",")
        .map((value) => value.replace(/^"|"$/g, "").trim());
      if (!name || !email) continue;
      imported.push({
        id: `customer_${Date.now()}_${imported.length}`,
        name,
        email,
        company: company || "—",
        initials: initials(name),
        status: "active",
        plan: plans.includes(plan as Customer["plan"]) ? (plan as Customer["plan"]) : "Pro",
        since: since || new Date().toLocaleDateString("en-US"),
        spend: "$0.00",
        projects: 0,
        seats: 1,
        lastActive: "Just now",
        billingAccount: `acct_${Date.now().toString(36)}${imported.length}`,
      });
    }
    if (!imported.length) {
      setNotice("No valid rows found in that file.");
      return;
    }
    setRecords((current) => [...imported, ...current]);
    setNotice(`${imported.length} customers imported`);
  }

  const tabs = {
    items: [
      { value: "customers", label: "Customers" },
      { value: "activity", label: "Activity Log" },
    ],
    value: tab,
    onChange: setTab,
  };

  const actions = (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void importCustomers(file);
          event.target.value = "";
        }}
      />
      <Button
        variant="outline"
        size="sm"
        className="h-7 gap-1.5"
        onClick={() => fileRef.current?.click()}
      >
        <Upload className="size-3" />
        Import
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="h-7 gap-1.5"
        onClick={exportCustomers}
      >
        <Download className="size-3" />
        Export
      </Button>
      <Button
        size="sm"
        className="h-7 gap-1.5"
        onClick={() => {
          setEditing(null);
          setFormOpen(true);
        }}
      >
        <Plus className="size-3" />
        Create customer
      </Button>
    </>
  );

  return (
    <>
      {isCustomers ? (
        <IndexTemplate<Customer>
          title="Customers"
          subtitle="Customer records with plan, status and last activity - search, filter and sort across every tab."
          actions={actions}
          tabs={tabs}
          statuses={{
            items: [
              { value: "all", label: "All", count: counts.all },
              { value: "active", label: "Active", count: counts.active },
              { value: "pending", label: "Pending", count: counts.pending },
            ],
            value: status,
            onChange: (value) => {
              setStatus(value);
              setPage(1);
            },
            trailing: { value: "archived", label: "Archive", icon: Archive },
          }}
          search={{
            value: query,
            onChange: (value) => {
              setQuery(value);
              setPage(1);
            },
            placeholder: "Search customers...",
          }}
          filters={{ count: applied.length, onClick: openFilters }}
          sort={{
            value: sort,
            options: sortOptions,
            onChange: (value) => {
              setSort(value);
              setPage(1);
            },
          }}
          view={{ value: view, onChange: setView }}
          meta={
            notice || selectedIds.length ? (
              <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                {selectedIds.length ? (
                  <>
                    <span>{selectedIds.length} selected</span>
                    <Button variant="outline" size="sm" className="h-6" onClick={archiveSelected}>
                      <Archive className="size-3" />
                      Archive selected
                    </Button>
                  </>
                ) : (
                  notice
                )}
              </span>
            ) : null
          }
          columns={customerColumns}
          data={rows}
          getRowId={(customer) => customer.id}
          rowActions={(customer) => (
            <CustomerRowActions
              customer={customer}
              onView={() => setDetail(customer)}
              onEdit={() => {
                setEditing(customer);
                setFormOpen(true);
              }}
              onArchive={() => archiveCustomer(customer)}
            />
          )}
          renderCard={(customer) => (
            <GridCard
              name={customer.name}
              initials={customer.initials}
              subtitle={customer.email}
              status={{
                label: customerStatusLabel[customer.status],
                tone: customerStatusTone[customer.status],
              }}
              meta={
                <>
                  <span className="rounded-sm bg-muted px-1.5 py-0.5 font-medium">
                    {customer.plan}
                  </span>
                  <span>Since {customer.since}</span>
                </>
              }
              accentTone={customerStatusTone[customer.status]}
              onClick={() => setDetail(customer)}
              actions={
                <>
                  <span className="text-[10px] text-muted-foreground">{customer.lastActive}</span>
                  <span className="flex items-center gap-2">
                    <IconButton
                      icon={Eye}
                      label={`View ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                      onClick={() => setDetail(customer)}
                    />
                    <IconButton
                      icon={Pencil}
                      label={`Edit ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                      onClick={() => {
                        setEditing(customer);
                        setFormOpen(true);
                      }}
                    />
                    <IconButton
                      icon={Archive}
                      label={`Archive ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                      onClick={() => archiveCustomer(customer)}
                    />
                  </span>
                </>
              }
            />
          )}
          selectable
          onSelectionChange={setSelectedIds}
          pagination={{
            page: currentPage,
            pageSize,
            total,
            onPageChange: setPage,
          }}
          empty={{
            title: "No customers found",
            description: "Try a different search term or clear the filters.",
            action: (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ),
          }}
        />
      ) : (
        <IndexTemplate<ActivityRow>
          title="Customers"
          subtitle="Every change made to a customer record, in reverse chronological order."
          tabs={tabs}
          search={{
            value: query,
            onChange: setQuery,
            placeholder: "Search activity...",
          }}
          columns={activityColumns}
          data={filteredActivity}
          getRowId={(row) => row.id}
          empty={{
            title: "No activity yet",
            description: "Events appear here as soon as records change.",
          }}
        />
      )}

      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Filters</DialogTitle>
            <DialogDescription>
              Narrow the list by status. Sort lives in the toolbar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5 py-1">
            <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
              Status
            </p>
            {filterStatuses.map((value) => {
              const checked = draft.includes(value);
              return (
                <label key={value} className="flex cursor-pointer items-center gap-2 text-xs">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(state) =>
                      setDraft((current) =>
                        state === true
                          ? [...current, value]
                          : current.filter((item) => item !== value)
                      )
                    }
                  />
                  {customerStatusLabel[value]}
                  <StatusBadge tone={customerStatusTone[value]} className="ml-auto">
                    {records.filter((customer) => customer.status === value).length}
                  </StatusBadge>
                </label>
              );
            })}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" size="sm" onClick={resetFilters} className="mr-auto">
              Reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => setFilterOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={applyFilters}>
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CustomerFormDialog
        open={formOpen}
        customer={editing}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        onSave={saveCustomer}
      />

      <CustomerDetailDialog
        customer={detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
        onEdit={(customer) => {
          setDetail(null);
          setEditing(customer);
          setFormOpen(true);
        }}
        onArchive={archiveCustomer}
      />
    </>
  );
}
