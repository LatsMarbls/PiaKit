import { getPrincipal } from "@/access-control/principal";

export const dynamic = "force-dynamic";

export async function GET() {
  const principal = await getPrincipal();
  if (!principal) return Response.json(null, { status: 401 });

  return Response.json({
    adminId: principal.adminId,
    name: principal.name,
    email: principal.email,
    role: principal.roleName,
    isSuperAdmin: principal.isSuperAdmin,
    permissions: [...principal.permissions],
  });
}
