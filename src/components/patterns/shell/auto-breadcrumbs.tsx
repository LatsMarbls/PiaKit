"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/patterns/shell/breadcrumbs";
import { pageMeta } from "@/config/nav";

export function AutoBreadcrumbs() {
  const pathname = usePathname();

  const items = React.useMemo<Crumb[]>(() => {
    const meta = pageMeta[pathname];
    if (meta) {
      return [{ label: meta.group ?? "Workspace" }, { label: meta.title }];
    }
    return [{ label: "Workspace" }];
  }, [pathname]);

  return <Breadcrumbs items={items} className="hidden sm:block" />;
}
