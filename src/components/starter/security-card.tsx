"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, MonitorSmartphone, Smartphone } from "lucide-react";
import { Btn, Panel, Pill } from "@/components/starter/ui";
import { MfaDialog } from "@/components/starter/mfa-dialog";
import { SessionDialog } from "@/components/starter/session-dialog";

export function SecurityCard({
  compact = false,
  initialMfaEnabled = false,
  passwordChangedLabel,
}: {
  compact?: boolean;
  initialMfaEnabled?: boolean;
  passwordChangedLabel?: string;
}) {
  const router = useRouter();
  const [mfaEnabled, setMfaEnabled] = React.useState(initialMfaEnabled);
  const [mfaOpen, setMfaOpen] = React.useState(false);
  const [sessionsOpen, setSessionsOpen] = React.useState(false);

  return (
    <>
      <Panel className={compact ? "p-4" : "p-5"}>
        <div className="space-y-[18px]">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium">Security</h2>
              <p className="text-[11px] text-muted-foreground">
                Password, two-factor authentication and active sessions.
              </p>
            </div>
            <Pill tone="success" className="h-4">
              Strong
            </Pill>
          </div>
          <div className="h-px bg-border" />

          <div className="divide-y divide-border-subtle">
            <div className="flex flex-wrap items-center gap-3.5 py-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
                <KeyRound className="size-[15px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">Password</p>
                <p className="text-[11px] text-muted-foreground">
                  {passwordChangedLabel ? `Last changed ${passwordChangedLabel}` : "Change your password anytime"}
                </p>
              </div>
              <Btn
                variant="outline"
                height={32}
                onClick={() => router.push("/profile/password")}
              >
                Change password
              </Btn>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 py-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
                <Smartphone className="size-[15px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">Two-factor authentication</p>
                <p className="text-[11px] text-muted-foreground">
                  {mfaEnabled
                    ? "Authenticator app · required at every sign-in"
                    : "Not enabled · add a second step at sign-in"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {mfaEnabled ? <Pill tone="success">Enabled</Pill> : null}
                <Btn variant="outline" height={32} onClick={() => setMfaOpen(true)}>
                  {mfaEnabled ? "Manage" : "Set up MFA"}
                </Btn>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 py-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
                <MonitorSmartphone className="size-[15px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">Active sessions</p>
                <p className="text-[11px] text-muted-foreground">
                  Review and revoke devices signed in to this account.
                </p>
              </div>
              <Btn variant="outline" height={32} onClick={() => setSessionsOpen(true)}>
                Manage sessions
              </Btn>
            </div>
          </div>
        </div>
      </Panel>

      <MfaDialog
        open={mfaOpen}
        onOpenChange={setMfaOpen}
        mode={mfaEnabled ? "active" : "setup"}
        onEnabled={() => {
          setMfaEnabled(true);
          router.refresh();
        }}
        onDisabled={() => {
          setMfaEnabled(false);
          router.refresh();
        }}
      />

      <SessionDialog open={sessionsOpen} onOpenChange={setSessionsOpen} />
    </>
  );
}
