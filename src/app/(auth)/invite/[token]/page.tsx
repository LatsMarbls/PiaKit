import Link from "next/link";
import { eq } from "drizzle-orm";
import { MailCheck } from "lucide-react";
import { getDb } from "@/db";
import { invitations, roles, user } from "@/db/schema";
import { AuthShell, BrandFootShield } from "@/components/starter/auth";
import { sha256 } from "@/lib/tokens";
import { AcceptInviteForm } from "./accept-invite-form";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const db = getDb();
  const tokenHash = await sha256(token);

  const invitation = await db.query.invitations.findFirst({
    where: eq(invitations.tokenHash, tokenHash),
  });

  if (!invitation || invitation.acceptedAt || invitation.expiresAt.getTime() < Date.now()) {
    return (
      <AuthShell
        headline="This invite is no longer valid."
        body="Invite links work once and expire after seven days. Ask an admin to send you a fresh invite."
        headlineSize={30}
        brandFoot={<BrandFootShield>Invites are single-use.</BrandFootShield>}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3">
            <MailCheck className="size-4 text-muted-foreground" />
            <p className="text-[13px] text-muted-foreground">
              {invitation?.acceptedAt
                ? "This invite has already been used."
                : "This invite link is invalid or has expired."}
            </p>
          </div>
          <Link
            href="/login"
            className="flex h-[42px] w-full items-center justify-center rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
          >
            Go to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  const [role, inviter] = await Promise.all([
    db.query.roles.findFirst({ where: eq(roles.id, invitation.roleId) }),
    invitation.invitedBy
      ? db.query.user.findFirst({ where: eq(user.id, invitation.invitedBy) })
      : Promise.resolve(undefined),
  ]);

  return (
    <AuthShell
      headline="Welcome to the console."
      body="You were invited as an admin. Set a password now to finish setting up your account."
      headlineSize={30}
      brandBlock={{
        type: "invited",
        name: inviter?.name ?? "LatsMarbls",
        meta: `${role?.name ?? "Admin"} · expires in ${Math.max(
          1,
          Math.ceil((invitation.expiresAt.getTime() - Date.now()) / 86_400_000)
        )} days`,
      }}
      brandFoot={
        <BrandFootShield>This link works once and expires after 7 days.</BrandFootShield>
      }
    >
      <AcceptInviteForm
        token={token}
        name={invitation.name?.trim() || invitation.email}
        email={invitation.email}
        roleName={role?.name ?? "Admin"}
        inviterName={inviter?.name ?? "a LatsMarbls admin"}
      />
    </AuthShell>
  );
}
