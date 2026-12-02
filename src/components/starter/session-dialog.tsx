"use client";

import * as React from "react";
import {
  Info,
  Laptop,
  LogOut,
  MonitorSmartphone,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Btn, Pill } from "@/components/starter/ui";
import { authClient } from "@/lib/auth-client";

type SessionRow = {
  id: string;
  token: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
  current: boolean;
};

function describeAgent(userAgent: string | null) {
  if (!userAgent) return "Unknown browser";
  if (/iphone|ipad|ios/i.test(userAgent)) return "iOS · Mobile Safari";
  if (/android/i.test(userAgent)) return "Android · Chrome";
  if (/mac os/i.test(userAgent)) return "macOS · Browser";
  if (/windows/i.test(userAgent)) return "Windows · Browser";
  return userAgent.slice(0, 60);
}

function relative(date: Date) {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "active now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

export function SessionDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [sessions, setSessions] = React.useState<SessionRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const [list, current] = await Promise.all([
      authClient.listSessions(),
      authClient.getSession(),
    ]);
    setLoading(false);
    if (list.error) {
      setError(list.error.message ?? "Unable to load sessions.");
      return;
    }
    const currentToken = current.data?.session?.token;
    setSessions(
      (list.data ?? []).map((session) => ({
        id: session.id,
        token: session.token,
        userAgent: session.userAgent ?? null,
        ipAddress: session.ipAddress ?? null,
        createdAt: new Date(session.createdAt),
        updatedAt: new Date(session.updatedAt),
        current: session.token === currentToken,
      }))
    );
  }, []);

  React.useEffect(() => {
    if (open) void load();
  }, [open, load]);

  async function revoke(token: string) {
    const result = await authClient.revokeSession({ token });
    if (result.error) {
      setError(result.error.message ?? "Unable to revoke that session.");
      return;
    }
    setSessions((rows) => rows.filter((row) => row.token !== token));
    toast("Session revoked");
  }

  async function revokeOthers() {
    const result = await authClient.revokeOtherSessions();
    if (result.error) {
      setError(result.error.message ?? "Unable to sign out other sessions.");
      return;
    }
    await load();
    toast("Signed out of all other sessions");
  }

  const current = sessions.find((row) => row.current);
  const others = sessions.filter((row) => !row.current);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="grid w-[600px] max-w-[calc(100vw-2rem)] grid-cols-[minmax(0,1fr)] gap-4 rounded-xl p-5 sm:max-w-[600px]"
      >
        <DialogTitle className="sr-only">Active sessions</DialogTitle>

        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-neutral-600">
            <MonitorSmartphone className="size-[15px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-medium">Active sessions</p>
            <p className="text-[12px] leading-4 text-muted-foreground">
              {loading
                ? "Loading your sessions…"
                : `You're signed in on ${sessions.length} ${sessions.length === 1 ? "device" : "devices"}. Revoke any session you don't recognise — it signs out immediately.`}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <div className="h-px bg-border" />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-muted-foreground">Current session</span>
            <span className="text-[11px] text-muted-foreground">
              {current?.ipAddress ?? "—"}
            </span>
          </div>

          <div className="flex h-12 items-center gap-3 rounded-lg border border-border px-3 py-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
              <Laptop className="size-[13px]" />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[13px] font-medium">
                  {current ? describeAgent(current.userAgent) : "This device"}
                </p>
                <Pill tone="neutral" size={13} className="text-[10px]">
                  This device
                </Pill>
              </div>
              <p className="truncate text-[12px] text-muted-foreground">
                {current ? `Signed in ${relative(current.createdAt)}` : "Active now"}
              </p>
            </div>
            <span className="text-[11px] text-muted-foreground">This device</span>
          </div>

          <p className="pt-1.5 text-[12px] text-muted-foreground">Other sessions</p>

          {others.map((session) => (
            <div
              key={session.id}
              className="flex h-12 items-center gap-3 rounded-lg border border-border px-3 py-2.5"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
                <Laptop className="size-[13px]" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-medium">
                  {describeAgent(session.userAgent)}
                </p>
                <p className="truncate text-[12px] text-muted-foreground">
                  {session.ipAddress ?? "Unknown IP"} · {relative(session.updatedAt)}
                </p>
              </div>
              <Btn
                variant="outline"
                height={26}
                radius={6}
                className="gap-1 text-[11px]"
                onClick={() => void revoke(session.token)}
              >
                <LogOut className="size-3" />
                Revoke
              </Btn>
            </div>
          ))}

          {!loading && others.length === 0 ? (
            <p className="rounded-lg bg-muted px-3 py-2.5 text-[12px] text-muted-foreground">
              No other sessions. You&apos;re only signed in here.
            </p>
          ) : null}

          {error ? (
            <p className="rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive">
              {error}
            </p>
          ) : null}
        </div>

        <div className="h-px bg-border" />

        <div className="flex items-center gap-2">
          <Btn
            variant="outline"
            height={30}
            className="gap-1.5"
            onClick={() => void revokeOthers()}
            disabled={others.length === 0}
          >
            <LogOut className="size-3" />
            Sign out all other sessions
          </Btn>
          <div className="flex-1" />
          <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
            Close
          </Btn>
          <Btn variant="primary" height={30} onClick={() => onOpenChange(false)}>
            Done
          </Btn>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Info className="size-3" />
          Changing your password signs out all other sessions automatically.
        </p>
      </DialogContent>
    </Dialog>
  );
}
