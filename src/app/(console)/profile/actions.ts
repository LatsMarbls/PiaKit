"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, getEnv } from "@/db";
import { user } from "@/db/schema";
import { getPrincipal } from "@/access-control/principal";

export type ProfileActionResult = { ok?: boolean; error?: string; image?: string };

export async function updateProfile(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}): Promise<ProfileActionResult> {
  try {
    const principal = await getPrincipal();
    if (!principal) return { error: "Not signed in." };

    const name = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
    const email = input.email.trim().toLowerCase();
    const phone = input.phone?.trim() || null;
    if (!name) return { error: "Your name is required." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return { error: "Enter a valid email address." };
    }

    const db = getDb();
    const clash = await db.query.user.findFirst({ where: eq(user.email, email) });
    if (clash && clash.id !== principal.adminId) {
      return { error: "Another admin already uses that email." };
    }

    await db
      .update(user)
      .set({ name, email, phone })
      .where(eq(user.id, principal.adminId));
    revalidatePath("/profile");
    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save your profile.",
    };
  }
}

export async function uploadAvatar(formData: FormData): Promise<ProfileActionResult> {
  try {
    const principal = await getPrincipal();
    if (!principal) return { error: "Not signed in." };

    const file = formData.get("avatar");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Choose an image to upload." };
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return { error: "Use a JPG, PNG or WebP image." };
    }
    if (file.size > 2 * 1024 * 1024) {
      return { error: "Images must be 2 MB or smaller." };
    }

    const key = `${principal.adminId}-${Date.now()}`;
    const env = getEnv();
    await env.AVATARS.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });
    const image = `/api/avatar/${key}`;
    await getDb().update(user).set({ image }).where(eq(user.id, principal.adminId));
    revalidatePath("/profile");
    return { ok: true, image };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to upload the image.",
    };
  }
}

export async function removeAvatar(): Promise<ProfileActionResult> {
  try {
    const principal = await getPrincipal();
    if (!principal) return { error: "Not signed in." };
    await getDb().update(user).set({ image: null }).where(eq(user.id, principal.adminId));
    revalidatePath("/profile");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to remove the image.",
    };
  }
}
