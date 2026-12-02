"use client";

import * as React from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Copy,
  Download,
  Info,
  ShieldCheck,
  ShieldOff,
  ShieldPlus,
  Smartphone,
  X,
} from "lucide-react";
import { toast } from "sonner";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Btn } from "@/components/starter/ui";
import { authClient } from "@/lib/auth-client";

function QrPlaceholder() {
  const cells: React.ReactNode[] = [];
  const finder = (ox: number, oy: number) => (
    <g key={`f-${ox}-${oy}`}>
      <rect x={ox} y={oy} width="7" height="7" fill="#171717" />
      <rect x={ox + 1} y={oy + 1} width="5" height="5" fill="#ffffff" />
      <rect x={ox + 2} y={oy + 2} width="3" height="3" fill="#171717" />
    </g>
  );
  for (let y = 0; y < 21; y += 1) {
    for (let x = 0; x < 21; x += 1) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (inFinder) continue;
      if ((x * 3 + y * 5 + x * y) % 3 === 0) {
        cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#171717" />);
      }
    }
  }
  return (
    <div className="rounded-md border border-border bg-white p-1.5">
      <svg viewBox="0 0 21 21" className="size-[126px]" aria-label="QR code">
        <rect width="21" height="21" fill="#ffffff" />
        {cells}
        {finder(0, 0)}
        {finder(14, 0)}
        {finder(0, 14)}
      </svg>
    </div>
  );
}

function OtpInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, index) => value[index] ?? "");

  return (
    <div className="flex gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={digit}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(-1);
            const chars = value.padEnd(6, " ").split("");
            chars[index] = next || " ";
            onChange(chars.join("").replace(/\s/g, "").slice(0, 6));
            if (next && index < 5) refs.current[index + 1]?.focus();
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digit && index > 0) {
              refs.current[index - 1]?.focus();
            }
          }}
          inputMode="numeric"
          aria-label={`Digit ${index + 1}`}
          className="h-[38px] w-8 rounded-[7px] border border-border bg-card text-center text-[13px] font-medium outline-none focus:border-ring"
        />
      ))}
      <span className="self-center text-[11px] text-muted-foreground">
        Code refreshes every 30s
      </span>
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <input
      type="password"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      autoComplete="current-password"
      className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
    />
  );
}

export function MfaDialog({
  open,
  onOpenChange,
  mode,
  onEnabled,
  onDisabled,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "setup" | "active";
  onEnabled: () => void;
  onDisabled: () => void;
}) {
  const [stage, setStage] = React.useState<"password" | "scan">("password");
  const [password, setPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [secret, setSecret] = React.useState("");
  const [qrDataUrl, setQrDataUrl] = React.useState("");
  const [backupCodes, setBackupCodes] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setStage("password");
      setPassword("");
      setCode("");
      setSecret("");
      setQrDataUrl("");
      setBackupCodes([]);
      setError(null);
    }
  }, [open, mode]);

  const copy = (value: string, message: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    toast(message);
  };

  async function beginSetup() {
    setError(null);
    setBusy(true);
    const result = await authClient.twoFactor.enable({ password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to start two-factor setup.");
      return;
    }
    const data = result.data as { totpURI?: string; backupCodes?: string[] };
    const match = data.totpURI?.match(/[?&]secret=([^&]+)/);
    setSecret(match?.[1] ?? "");
    if (data.totpURI) {
      try {
        setQrDataUrl(
          await QRCode.toDataURL(data.totpURI, {
            width: 252,
            margin: 1,
            color: { dark: "#171717", light: "#ffffff" },
          })
        );
      } catch {
        setQrDataUrl("");
      }
    }
    setBackupCodes(data.backupCodes ?? []);
    setStage("scan");
  }

  async function verify() {
    setError(null);
    setBusy(true);
    const result = await authClient.twoFactor.verifyTotp({ code });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "That code was not valid.");
      return;
    }
    onEnabled();
    toast("Two-factor authentication enabled");
    onOpenChange(false);
  }

  async function disable() {
    setError(null);
    setBusy(true);
    const result = await authClient.twoFactor.disable({ password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to disable two-factor authentication.");
      return;
    }
    onDisabled();
    toast("Two-factor authentication disabled");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="grid w-[476px] max-w-[calc(100vw-2rem)] grid-cols-[minmax(0,1fr)] gap-4 rounded-xl p-5 sm:max-w-[476px]"
      >
        <DialogTitle className="sr-only">
          {mode === "setup" ? "Set up two-factor authentication" : "Two-factor authentication is on"}
        </DialogTitle>

        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-neutral-600">
            {mode === "setup" ? (
              <ShieldPlus className="size-[15px]" />
            ) : (
              <ShieldCheck className="size-[15px]" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-medium">
              {mode === "setup"
                ? "Set up two-factor authentication"
                : "Two-factor authentication is on"}
            </p>
            <p className="text-[12px] leading-4 text-muted-foreground">
              {mode === "setup"
                ? "Add a second step at sign-in with an authenticator app."
                : "Your account is protected with an authenticator app. A 6-digit code is required at every sign-in."}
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

        {mode === "setup" ? (
          stage === "password" ? (
            <>
              <div className="space-y-2">
                <p className="text-[12px] font-medium">Confirm your password</p>
                <p className="text-[11px] text-muted-foreground">
                  We&apos;ll generate a secret for your authenticator app.
                </p>
                <PasswordField value={password} onChange={setPassword} placeholder="Current password" />
              </div>
              <div className="flex items-center gap-2">
                <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
                  Cancel
                </Btn>
                <div className="flex-1" />
                <Btn
                  variant="primary"
                  height={30}
                  onClick={() => void beginSetup()}
                  disabled={busy || !password}
                >
                  {busy ? "Preparing…" : "Continue"}
                </Btn>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-4">
                {qrDataUrl ? (
                  <div className="rounded-md border border-border bg-white p-1.5">
                    <Image
                      src={qrDataUrl}
                      alt="Authenticator QR code"
                      width={126}
                      height={126}
                      unoptimized
                    />
                  </div>
                ) : (
                  <QrPlaceholder />
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="space-y-1">
                    <p className="text-[12px] font-medium">1 · Scan with your app</p>
                    <p className="text-[12px] leading-4 text-muted-foreground">
                      Use Google Authenticator, 1Password, Authy or any TOTP app.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[12px] font-medium">2 · Or enter this key manually</p>
                    <div className="flex h-7 items-center gap-1.5 rounded-[7px] bg-muted px-2 font-mono text-[11px]">
                      <span className="flex-1 truncate">{secret || "Generating…"}</span>
                      <button
                        type="button"
                        aria-label="Copy key"
                        onClick={() => secret && copy(secret, "Key copied")}
                      >
                        <Copy className="size-3 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-px bg-border" />

              <div className="space-y-[7px]">
                <p className="text-[12px] font-medium">
                  3 · Enter the 6-digit code from your app
                </p>
                <OtpInput value={code} onChange={setCode} />
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-center gap-2">
                <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
                  Cancel
                </Btn>
                <div className="flex-1" />
                <Btn
                  variant="primary"
                  height={30}
                  onClick={() => void verify()}
                  disabled={busy || code.length < 6}
                >
                  {busy ? "Verifying…" : "Verify and enable"}
                </Btn>
              </div>
            </>
          )
        ) : (
          <>
            <div className="flex items-center gap-2 rounded-lg border border-success-border bg-success-soft px-2.5 py-2 text-[12px] text-success">
              <CheckCircle2 className="size-3" />
              <span className="flex-1">Enabled · authenticator app</span>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border p-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-neutral-600">
                <Smartphone className="size-[13px]" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-[13px] font-medium">Authenticator app</p>
                <p className="text-[11px] leading-4 text-muted-foreground">
                  A 6-digit code is required at every sign-in.
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-medium">Recovery codes</p>
                  <p className="text-[12px] text-muted-foreground">
                    Store them somewhere safe. Each code works once.
                  </p>
                </div>
                <Btn
                  variant="outline"
                  height={30}
                  onClick={() =>
                    copy(
                      backupCodes.length ? backupCodes.join("\n") : "No new codes in this session",
                      "Recovery codes copied"
                    )
                  }
                >
                  <Download className="size-3" />
                  Download
                </Btn>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(backupCodes.length
                  ? backupCodes
                  : Array.from({ length: 8 }, () => "••••-••••")
                ).map((value, index) => (
                  <span
                    key={`${value}-${index}`}
                    className="flex h-6 items-center justify-center rounded-md bg-muted px-1 font-mono text-[10px] text-neutral-700"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Info className="size-3" />
              <span className="flex-1">Enter your password to turn 2FA off.</span>
            </div>
            <PasswordField value={password} onChange={setPassword} placeholder="Current password" />

            <div className="h-px bg-border" />
            <div className="flex items-center gap-2">
              <Btn
                variant="danger"
                height={30}
                onClick={() => void disable()}
                disabled={busy || !password}
              >
                <ShieldOff className="size-3" />
                {busy ? "Disabling…" : "Disable 2FA"}
              </Btn>
              <div className="flex-1" />
              <Btn variant="outline" height={30} onClick={() => onOpenChange(false)}>
                Done
              </Btn>
            </div>
          </>
        )}

        {error ? (
          <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
            {error}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
