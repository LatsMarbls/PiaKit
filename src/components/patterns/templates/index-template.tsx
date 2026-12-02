"use client";

import * as React from "react";
import { PageHeader } from "@/components/patterns/page/page-header";
import { TabBar, type TabItem } from "@/components/patterns/page/tabs-bar";
import { StatusTabs, type StatusTab } from "@/components/patterns/page/status-tabs";
import { Toolbar, type SortOption } from "@/components/patterns/page/toolbar";
import { PaginationStrip } from "@/components/patterns/page/pagination-strip";
import { DataTable, type Column } from "@/components/patterns/data/data-table";
import { EmptyState } from "@/components/patterns/data/empty-state";
import { cn } from "@/lib/utils";

type IndexTemplateProps<T> = {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;

  tabs?: { items: TabItem[]; value: string; onChange: (value: string) => void };
  statuses?: {
    items: StatusTab[];
    value: string;
    onChange: (value: string) => void;
    trailing?: StatusTab;
    onTrailingClick?: () => void;
  };

  search?: { value: string; onChange: (value: string) => void; placeholder?: string };
  filters?: { count?: number; onClick: () => void };
  sort?: { value: string; options: SortOption[]; onChange: (value: string) => void };
  view?: { value: "list" | "grid"; onChange: (value: "list" | "grid") => void };

  columns: Column<T>[];
  data: T[];
  getRowId: (row: T) => string;
  rowActions?: (row: T) => React.ReactNode;
  renderCard?: (row: T) => React.ReactNode;
  selectable?: boolean;
  onSelectionChange?: (ids: string[]) => void;

  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };

  loading?: boolean;
  empty?: { title: string; description?: string; action?: React.ReactNode };
  className?: string;
};

export function IndexTemplate<T>({
  title,
  subtitle,
  actions,
  meta,
  tabs,
  statuses,
  search,
  filters,
  sort,
  view,
  columns,
  data,
  getRowId,
  rowActions,
  renderCard,
  selectable,
  onSelectionChange,
  pagination,
  loading,
  empty,
  className,
}: IndexTemplateProps<T>) {
  const viewValue = view?.value ?? "list";

  return (
    <div className={cn("mx-auto w-full max-w-[1440px] px-5 py-4", className)}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={actions}
        meta={meta}
        className="pb-3"
      />

      {tabs ? (
        <TabBar
          items={tabs.items}
          value={tabs.value}
          onChange={tabs.onChange}
          className="mt-1"
        />
      ) : null}

      <div className="mt-3 space-y-3">
        {statuses ? (
          <StatusTabs
            items={statuses.items}
            value={statuses.value}
            onChange={statuses.onChange}
            trailing={statuses.trailing}
            onTrailingClick={statuses.onTrailingClick}
          />
        ) : null}

        <Toolbar
          search={search}
          filters={filters}
          sort={sort}
          view={view}
        />

        {viewValue === "grid" && renderCard ? (
          data.length === 0 && !loading ? (
            <div className="rounded-xl border border-border bg-card">
              <EmptyState
                title={empty?.title ?? "Nothing here yet"}
                description={empty?.description}
                action={empty?.action}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.map((row) => (
                <React.Fragment key={getRowId(row)}>{renderCard(row)}</React.Fragment>
              ))}
            </div>
          )
        ) : (
          <DataTable
            data={data}
            columns={columns}
            getRowId={getRowId}
            rowActions={rowActions}
            selectable={selectable}
            onSelectionChange={onSelectionChange}
            loading={loading}
            empty={empty}
          />
        )}

        {pagination ? (
          <PaginationStrip
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onPageChange={pagination.onPageChange}
          />
        ) : null}
      </div>
    </div>
  );
}
