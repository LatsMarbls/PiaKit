import { redirect } from "next/navigation";
import { getPrincipal } from "@/access-control/principal";
import {
  PrincipalProvider,
  type PrincipalUser,
} from "@/access-control/principal-context";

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

  const user: PrincipalUser = {
    name: principal.name,
    email: principal.email,
    initials: initials(principal.name) || "AD",
    roleName: principal.roleName ?? "No role",
  };

  return <PrincipalProvider user={user}>{children}</PrincipalProvider>;
}
