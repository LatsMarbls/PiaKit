"use server";

import { revalidatePath } from "next/cache";
import { getPrincipal } from "@/access-control/principal";
import { getDb } from "@/db";
import { auditLogs, user } from "@/db/schema";
import { eq } from "drizzle-orm";

export type PreferencesResult = { ok?: boolean; error?: string };

export async function savePreferences(input: {
  theme: string;
  accent: string;
}): Promise<PreferencesResult> {
  try {
    const principal = await getPrincipal();
    if (!principal) return { error: "Not signed in." };
    const db = getDb();
    await db
      .update(user)
      .set({ theme: input.theme, accent: input.accent })
      .where(eq(user.id, principal.adminId));
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: principal.adminId,
      action: "admin.preferences",
      targetType: "admin",
      targetId: principal.adminId,
      meta: JSON.stringify({ theme: input.theme, accent: input.accent }),
    });
    revalidatePath("/settings");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save preferences.",
    };
  }
}
