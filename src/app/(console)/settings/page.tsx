import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getPrincipal } from "@/access-control/principal";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { PreferencesView } from "./preferences-view";

export const dynamic = "force-dynamic";

export default async function PreferencesPage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/login");

  const admin = await getDb().query.user.findFirst({
    where: eq(user.id, principal.adminId),
  });

  return (
    <PreferencesView
      initialTheme={admin?.theme ?? "light"}
      initialAccent={admin?.accent ?? "Neutral"}
    />
  );
}
