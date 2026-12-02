import * as React from "react";
import { RecordHeader } from "@/components/patterns/data/record-header";
import type { StatusTone } from "@/components/ui/status-badge";
import { TabBar, type TabItem } from "@/components/patterns/page/tabs-bar";
import { cn } from "@/lib/utils";

type DetailTemplateProps = {
  header: {
    name: string;
    initials?: string;
    status?: { label: string; tone: StatusTone };
    subtitle?: React.ReactNode;
    actions?: React.ReactNode;
  };
  tabs?: { items: TabItem[]; value: string; onChange: (value: string) => void };
  children: React.ReactNode;
  className?: string;
};

export function DetailTemplate({
  header,
  tabs,
  children,
  className,
}: DetailTemplateProps) {
  return (
    <div className={cn("mx-auto w-full max-w-[1440px] px-5 py-4", className)}>
      <RecordHeader {...header} className="pb-3" />
      {tabs ? (
        <TabBar
          items={tabs.items}
          value={tabs.value}
          onChange={tabs.onChange}
          className="mt-1"
        />
      ) : null}
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}

export function DetailSplit({
  children,
  aside,
  className,
}: {
  children: React.ReactNode;
  aside: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]", className)}>
      <div className="min-w-0 space-y-4">{children}</div>
      <div className="min-w-0 space-y-4">{aside}</div>
    </div>
  );
}
