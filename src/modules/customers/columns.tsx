"use client";

import { useRouter } from "next/navigation";
import { Archive, Eye, Pencil } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Column } from "@/components/patterns/data/data-table";
import {
  customerStatusLabel,
  customerStatusTone,
  type Customer,
} from "@/modules/customers/types";

export const customerColumns: Column<Customer>[] = [
  {
    key: "customer",
    header: "Customer",
    cell: (customer) => (
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar className="size-7">
          <AvatarFallback className="bg-neutral-100 text-[10px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-200">
            {customer.initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-medium text-foreground">{customer.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{customer.email}</p>
        </div>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (customer) => (
      <StatusBadge tone={customerStatusTone[customer.status]}>
        {customerStatusLabel[customer.status]}
      </StatusBadge>
    ),
  },
  {
    key: "plan",
    header: "Plan",
    cell: (customer) => <span className="text-xs text-foreground">{customer.plan}</span>,
  },
  {
    key: "since",
    header: "Customer since",
    cell: (customer) => (
      <span className="tabular text-xs text-muted-foreground">{customer.since}</span>
    ),
  },
];

export function CustomerRowActions({
  customer,
  onView,
  onEdit,
  onArchive,
}: {
  customer: Customer;
  onView?: () => void;
  onEdit?: () => void;
  onArchive?: () => void;
}) {
  const router = useRouter();

  return (
    <>
      <IconButton
        icon={Eye}
        label={`View ${customer.name}`}
        size="icon-xs"
        className="size-[26px]"
        onClick={onView ?? (() => router.push(`/customers/${customer.id}`))}
      />
      <IconButton
        icon={Pencil}
        label={`Edit ${customer.name}`}
        size="icon-xs"
        className="size-[26px]"
        onClick={onEdit}
      />
      <IconButton
        icon={Archive}
        label={`Archive ${customer.name}`}
        size="icon-xs"
        className="size-[26px]"
        onClick={onArchive}
      />
    </>
  );
}
