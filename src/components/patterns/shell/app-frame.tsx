import { Suspense } from "react";
import { AppShell } from "@/components/patterns/shell/app-shell";
import { AutoBreadcrumbs } from "@/components/patterns/shell/auto-breadcrumbs";
import { getPrincipal } from "@/access-control/principal";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export async function AppFrame({ children }: { children: React.ReactNode }) {
  const principal = await getPrincipal();
  return (
    <AppShell
      height="default"
      user={
        principal
          ? {
              name: principal.name,
              email: principal.email,
              initials: initials(principal.name) || "AD",
            }
          : undefined
      }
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
