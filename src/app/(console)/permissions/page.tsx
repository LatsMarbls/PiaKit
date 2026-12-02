import { getPermissionData } from "@/access-control/queries";
import { PermissionsView } from "./permissions-view";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  const { rows, columns } = await getPermissionData();
  return <PermissionsView rows={rows} columns={columns} />;
}
