"use server";

import { revalidatePath } from "next/cache";
import type { PermissionKey } from "./catalog";
import { requirePermission } from "./can";
import { getDb } from "@/db";
import {
  archiveRole,
  assignRole,
  createRole,
  deleteRole,
  updateRole,
} from "./service";

export type ActionResult = { ok?: boolean; error?: string };

function failure(error: unknown): ActionResult {
  return {
    error: error instanceof Error ? error.message : "Something went wrong.",
  };
}

export async function createRoleAction(input: {
  name: string;
  description: string;
  permissions: PermissionKey[];
}): Promise<ActionResult> {
  try {
    const principal = await requirePermission("roles.create");
    await createRole(getDb(), principal.adminId, input);
    revalidatePath("/roles");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateRoleAction(
  roleId: string,
  input: { name: string; description: string; permissions: PermissionKey[] }
): Promise<ActionResult> {
  try {
    const principal = await requirePermission("roles.edit");
    await updateRole(getDb(), principal.adminId, roleId, input);
    revalidatePath("/roles");
    revalidatePath(`/roles/${roleId}`);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function archiveRoleAction(roleId: string): Promise<ActionResult> {
  try {
    const principal = await requirePermission("roles.delete");
    await archiveRole(getDb(), principal.adminId, roleId);
    revalidatePath("/roles");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteRoleAction(roleId: string): Promise<ActionResult> {
  try {
    const principal = await requirePermission("roles.delete");
    await deleteRole(getDb(), principal.adminId, roleId);
    revalidatePath("/roles");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function assignRoleAction(
  adminId: string,
  roleId: string
): Promise<ActionResult> {
  try {
    const principal = await requirePermission("roles.assign");
    await assignRole(getDb(), principal.adminId, adminId, roleId);
    revalidatePath("/admins");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
