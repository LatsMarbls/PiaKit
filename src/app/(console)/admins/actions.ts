"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/access-control/can";
import { getDb, getEnv } from "@/db";
import { invitations, roles, user } from "@/db/schema";
import { inviteEmail, sendEmail } from "@/lib/email";
import { randomToken, sha256 } from "@/lib/tokens";

export type ActionResult = { ok?: boolean; error?: string };

export async function inviteMember(formData: FormData): Promise<ActionResult> {
  try {
    const principal = await requirePermission("members.invite");
    const db = getDb();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const roleId = String(formData.get("roleId") ?? "");
    const name = `${String(formData.get("firstName") ?? "").trim()} ${String(
      formData.get("lastName") ?? ""
    ).trim()}`.trim();
    if (!email) return { error: "Work email is required." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return { error: "Enter a valid email address." };
    }

    const existing = await db.query.user.findFirst({ where: eq(user.email, email) });
    if (existing) return { error: "An admin with that email already exists." };

    const role = await db.query.roles.findFirst({ where: eq(roles.id, roleId) });
    if (!role) return { error: "Choose a role." };

    const token = randomToken();
    const tokenHash = await sha256(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db.insert(invitations).values({
      id: crypto.randomUUID(),
      email,
      name: name || null,
      roleId: role.id,
      tokenHash,
      expiresAt,
      invitedBy: principal.adminId,
    });

    const baseUrl =
      getEnv().BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:4400";
    await sendEmail({
      to: email,
      subject: "You're invited to LatsMarbls",
      html: inviteEmail(`${baseUrl}/invite/${token}`, role.name),
      apiKey: getEnv().RESEND_API_KEY,
      from: getEnv().RESEND_FROM,
    });

    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to send invite.",
    };
  }
}

export async function revokeInvite(id: string): Promise<ActionResult> {
  try {
    await requirePermission("members.invite");
    const db = getDb();
    await db.delete(invitations).where(and(eq(invitations.id, id), isNull(invitations.acceptedAt)));
    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to revoke invite." };
  }
}
