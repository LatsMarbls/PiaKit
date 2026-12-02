import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { Pencil } from "lucide-react";
import { getPrincipal } from "@/access-control/principal";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ConsoleShell } from "@/components/starter/console-shell";
import { ProfileSections } from "@/components/starter/profile-sections";
import { PageTitle } from "@/components/starter/ui";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/login");

  const admin = await getDb().query.user.findFirst({
    where: eq(user.id, principal.adminId),
  });

  return (
    <ConsoleShell
      variant="status"
      location="profile"
      breadcrumbs={[{ label: "Workspace" }, { label: "Profile" }]}
    >
      <PageTitle
        size={22}
        title="Profile"
        subtitle="Your account details and security settings."
        actions={
          <Link
            href="/profile/edit"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[7px] border border-border bg-card px-3 text-[13px] font-medium hover:bg-muted"
          >
            <Pencil className="size-3" />
            Edit profile
          </Link>
        }
      />
      <ProfileSections
        admin={{
          name: principal.name,
          email: principal.email,
          roleName: principal.roleName ?? "No role",
          image: admin?.image ?? null,
        }}
        mfaEnabled={Boolean(admin?.twoFactorEnabled)}
      />
    </ConsoleShell>
  );
}
