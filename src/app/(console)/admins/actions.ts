"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/access-control/can";
import { assertNotLastSuperAdmin } from "@/access-control/guards";
import { getDb, getEnv } from "@/db";
import { auditLogs, invitations, roles, session, user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { inviteEmail, sendEmail } from "@/lib/email";
import { randomToken, sha256 } from "@/lib/tokens";

export type ActionResult = { ok?: boolean; error?: string };

export async function inviteMember(formData: FormData): Promise<ActionResult> {
  try {
    const principal = await requirePermission("members.invite");
    const db = getDb();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const roleId = String(formData.get("roleId") ?? "");
    const phone = String(formData.get("mobile") ?? "").trim() || null;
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
      phone,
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
    const principal = await requirePermission("members.invite");
    const db = getDb();
    await db.delete(invitations).where(and(eq(invitations.id, id), isNull(invitations.acceptedAt)));
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: principal.adminId,
      action: "admin.invite.revoke",
      targetType: "invitation",
      targetId: id,
    });
    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to revoke invite." };
  }
}

export async function sendResetLink(adminId: string): Promise<ActionResult> {
  try {
    const principal = await requirePermission("members.reset");
    const db = getDb();
    const target = await db.query.user.findFirst({ where: eq(user.id, adminId) });
    if (!target) return { error: "Admin not found." };

    const baseUrl =
      getEnv().BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:4400";
    await getAuth().api.requestPasswordReset({
      body: { email: target.email, redirectTo: `${baseUrl}/forgot/reset` },
    });
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: principal.adminId,
      action: "admin.reset",
      targetType: "admin",
      targetId: adminId,
      meta: JSON.stringify({ email: target.email }),
    });
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to send a reset link.",
    };
  }
}

export async function updateAdminProfile(
  adminId: string,
  input: { firstName: string; lastName: string; email: string; phone?: string }
): Promise<ActionResult> {
  try {
    const principal = await requirePermission("members.archive");
    const db = getDb();
    const target = await db.query.user.findFirst({ where: eq(user.id, adminId) });
    if (!target) return { error: "Admin not found." };

    const name = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
    const email = input.email.trim().toLowerCase();
    const phone = input.phone?.trim() || null;
    if (!name) return { error: "Name is required." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return { error: "Enter a valid email address." };
    }
    const clash = await db.query.user.findFirst({ where: eq(user.email, email) });
    if (clash && clash.id !== adminId) return { error: "Another admin already uses that email." };

    await db.update(user).set({ name, email, phone }).where(eq(user.id, adminId));
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: principal.adminId,
      action: "admin.update",
      targetType: "admin",
      targetId: adminId,
      meta: JSON.stringify({ email }),
    });
    revalidatePath("/admins");
    revalidatePath(`/admins/${adminId}`);
    return { ok: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to update the admin." };
  }
}

export async function setAdminStatus(
  adminId: string,
  status: "active" | "suspended" | "archived"
): Promise<ActionResult> {
  try {
    const principal = await requirePermission("members.archive");
    const db = getDb();
    const target = await db.query.user.findFirst({ where: eq(user.id, adminId) });
    if (!target) return { error: "Admin not found." };
    if (status !== "active") await assertNotLastSuperAdmin(db, adminId);

    await db.update(user).set({ status }).where(eq(user.id, adminId));
    if (status !== "active") {
      await db.delete(session).where(eq(session.userId, adminId));
    }
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: principal.adminId,
      action: status === "active" ? "admin.restore" : "admin.archive",
      targetType: "admin",
      targetId: adminId,
      meta: JSON.stringify({ status, email: target.email }),
    });
    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to update the admin.",
    };
  }
}
