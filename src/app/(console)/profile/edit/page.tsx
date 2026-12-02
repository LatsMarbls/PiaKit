import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { getPrincipal } from "@/access-control/principal";
import { EditProfileForm } from "./edit-profile-form";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const principal = await getPrincipal();
  if (!principal) redirect("/login");

  const admin = await getDb().query.user.findFirst({
    where: eq(user.id, principal.adminId),
  });
  if (!admin) redirect("/login");

  return (
    <EditProfileForm
      admin={{
        name: admin.name,
        email: admin.email,
        image: admin.image ?? null,
        createdLabel: admin.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        mfaEnabled: Boolean(admin.twoFactorEnabled),
        phone: admin.phone ?? null,
      }}
    />
  );
}
