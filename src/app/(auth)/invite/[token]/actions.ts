"use server";

import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { getDb } from "@/db";
import { account, invitations, user } from "@/db/schema";
import { sha256 } from "@/lib/tokens";

export type AcceptInviteResult = { ok?: boolean; error?: string };

export async function acceptInvite(
  token: string,
  password: string
): Promise<AcceptInviteResult> {
  try {
    if (password.length < 12) {
      return { error: "Use at least 12 characters." };
    }

    const db = getDb();
    const tokenHash = await sha256(token);
    const invitation = await db.query.invitations.findFirst({
      where: eq(invitations.tokenHash, tokenHash),
    });

    if (!invitation) return { error: "This invite link is not valid." };
    if (invitation.acceptedAt) return { error: "This invite has already been used." };
    if (invitation.expiresAt.getTime() < Date.now()) {
      return { error: "This invite has expired. Ask an admin for a new one." };
    }

    const existing = await db.query.user.findFirst({
      where: eq(user.email, invitation.email),
    });
    if (existing) {
      return { error: "An admin with that email already exists. Sign in instead." };
    }

    const now = new Date();
    const adminId = crypto.randomUUID();
    const name = invitation.name?.trim() || invitation.email.split("@")[0].replace(/[._-]+/g, " ");
    const hash = await hashPassword(password);

    await db.insert(user).values({
      id: adminId,
      name,
      email: invitation.email,
      emailVerified: true,
      roleId: invitation.roleId,
      phone: invitation.phone ?? null,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: adminId,
      providerId: "credential",
      userId: adminId,
      password: hash,
      createdAt: now,
      updatedAt: now,
    });
    await db
      .update(invitations)
      .set({ acceptedAt: now })
      .where(eq(invitations.id, invitation.id));

    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to accept the invite.",
    };
  }
}
