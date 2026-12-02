import type { PermissionKey } from "./catalog";
import { getPrincipal, type Principal } from "./principal";

export class ForbiddenError extends Error {
  constructor(public permission: PermissionKey) {
    super(`Missing permission: ${permission}`);
    this.name = "ForbiddenError";
  }
}

export function can(principal: Principal | null, permission: PermissionKey) {
  if (!principal) return false;
  return principal.isSuperAdmin || principal.permissions.has(permission);
}

export function canAny(principal: Principal | null, permissions: PermissionKey[]) {
  return permissions.some((permission) => can(principal, permission));
}

export async function requirePermission(permission: PermissionKey) {
  const principal = await getPrincipal();
  if (!can(principal, permission)) throw new ForbiddenError(permission);
  return principal as Principal;
}

export function toPermissionSet(permissions: string[]) {
  return new Set(permissions as PermissionKey[]);
}
