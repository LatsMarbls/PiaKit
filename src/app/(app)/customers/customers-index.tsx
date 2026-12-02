"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, Download, Eye, Pencil, Plus, Upload } from "lucide-react";
import { toast } from "sonner";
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

export function CustomersIndex() {
  const router = useRouter();
  const [tab, setTab] = React.useState("customers");
  const [status, setStatus] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState("newest");
  const [view, setView] = React.useState<"list" | "grid">("list");
  const [page, setPage] = React.useState(1);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [applied, setApplied] = React.useState<CustomerStatus[]>([]);
  const [draft, setDraft] = React.useState<CustomerStatus[]>([]);

  const isCustomers = tab === "customers";

  const counts = React.useMemo(
    () => ({
      all: customers.length,
      active: customers.filter((customer) => customer.status === "active").length,
      pending: customers.filter((customer) => customer.status === "pending").length,
      archived: customers.filter((customer) => customer.status === "archived").length,
    }),
    []
  );

  const filtered = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = customers.filter((customer) => {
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
  }, [query, status, applied, sort]);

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
      <Button
        variant="outline"
        size="sm"
        className="h-7 gap-1.5"
        onClick={() => toast("Import flow ships with the pia-import pattern")}
      >
        <Upload className="size-3" />
        Import
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="h-7 gap-1.5"
        onClick={() => toast("Export flow ships with the pia-export pattern")}
      >
        <Download className="size-3" />
        Export
      </Button>
      <Button
        size="sm"
        className="h-7 gap-1.5"
        onClick={() => toast("Create flow is scheduled for phase 4")}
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
          columns={customerColumns}
          data={rows}
          getRowId={(customer) => customer.id}
          rowActions={(customer) => <CustomerRowActions customer={customer} />}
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
              onClick={() => router.push(`/customers/${customer.id}`)}
              actions={
                <>
                  <span className="text-[10px] text-muted-foreground">{customer.lastActive}</span>
                  <span className="flex items-center gap-2">
                    <IconButton
                      icon={Eye}
                      label={`View ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                      onClick={() => router.push(`/customers/${customer.id}`)}
                    />
                    <IconButton
                      icon={Pencil}
                      label={`Edit ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                    />
                    <IconButton
                      icon={Archive}
                      label={`Archive ${customer.name}`}
                      size="icon-xs"
                      className="size-5"
                    />
                  </span>
                </>
              }
            />
          )}
          selectable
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
                    {customers.filter((customer) => customer.status === value).length}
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
    </>
  );
}
