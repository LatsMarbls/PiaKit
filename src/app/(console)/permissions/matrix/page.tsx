import { getPermissionData } from "@/access-control/queries";
import { MatrixView } from "./matrix-view";

export const dynamic = "force-dynamic";

export default async function MatrixPage() {
  const { rows, columns } = await getPermissionData();
  return <MatrixView rows={rows} columns={columns} />;
}
