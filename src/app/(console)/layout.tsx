import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getPrincipal } from "@/access-control/principal";
import { getDb } from "@/db";
import { user as adminTable } from "@/db/schema";
import {
  PrincipalProvider,
} from "@/access-control/principal-context";
import type { PrincipalUser } from "@/types/principal";
import { ThemePreference } from "@/components/starter/theme-preference";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const principal = await getPrincipal();
  if (!principal) redirect("/login");

  const admin = await getDb().query.user.findFirst({
    where: eq(adminTable.id, principal.adminId),
  });

  const user: PrincipalUser = {
    name: principal.name,
    email: principal.email,
    initials: initials(principal.name) || "AD",
    roleName: principal.roleName ?? "No role",
    theme: admin?.theme ?? "light",
    accent: admin?.accent ?? "Neutral",
  };

  return (
    <PrincipalProvider user={user}>
      <ThemePreference theme={user.theme ?? "light"} accent={user.accent ?? "Neutral"} />
      {children}
    </PrincipalProvider>
  );
}
