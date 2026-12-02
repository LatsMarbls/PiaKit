"use client";

import * as React from "react";
import { History, Info } from "lucide-react";
import { StarterTabs } from "@/components/starter/ui";

export function AdminDetailTabs({
  information,
  activity,
}: {
  information: React.ReactNode;
  activity: React.ReactNode;
}) {
  const [tab, setTab] = React.useState("information");

  return (
    <div className="space-y-4">
      <StarterTabs
        items={[
          { value: "information", label: "Information", icon: Info },
          { value: "activity", label: "Activity Log", icon: History },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "information" ? information : activity}
    </div>
  );
}
