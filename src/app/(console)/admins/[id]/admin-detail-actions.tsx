"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, KeyRound, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Btn } from "@/components/starter/ui";
import { sendResetLink, setAdminStatus } from "../actions";

export function AdminDetailActions({
  adminId,
  status,
  canReset,
  canArchive,
}: {
  adminId: string;
  status: string;
  canReset: boolean;
  canArchive: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function reset() {
    setBusy(true);
    const result = await sendResetLink(adminId);
    setBusy(false);
    if (result.error) toast.error(result.error);
    else toast("Reset link sent");
  }

  async function toggleArchive() {
    if (status !== "archived" && !window.confirm("Archive this admin?")) return;
    setBusy(true);
    const result = await setAdminStatus(adminId, status === "archived" ? "active" : "archived");
    setBusy(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast(status === "archived" ? "Admin restored" : "Admin archived");
    router.push("/admins");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      {canReset && status === "active" ? (
        <Btn variant="outline" height={32} onClick={reset} disabled={busy}>
          <KeyRound className="size-3" />
          Send reset
        </Btn>
      ) : null}
      {canArchive ? (
        <Btn variant="outline" height={32} onClick={toggleArchive} disabled={busy}>
          {status === "archived" ? (
            <RotateCcw className="size-3" />
          ) : (
            <Archive className="size-3" />
          )}
          {status === "archived" ? "Restore" : "Archive"}
        </Btn>
      ) : null}
    </div>
  );
}
