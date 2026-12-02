import { Suspense } from "react";
import { AppShell } from "@/components/patterns/shell/app-shell";
import { AutoBreadcrumbs } from "@/components/patterns/shell/auto-breadcrumbs";

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      height="default"
      breadcrumbsSlot={
        <Suspense fallback={null}>
          <AutoBreadcrumbs />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
