"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, LabelRow, PageTitle, Panel } from "@/components/starter/ui";
import { Checkbox } from "@/components/ui/checkbox";
import { authClient } from "@/lib/auth-client";

function PasswordInput({
  value,
  onChange,
  name,
}: {
  value: string;
  onChange: (value: string) => void;
  name?: string;
}) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="flex h-8 items-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5 focus-within:border-ring">
      <input
        type={visible ? "text" : "password"}
        value={value}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent text-[12px] outline-none"
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((value) => !value)}
        className="text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
      </button>
    </div>
  );
}

const requirements = [
  "Be at least 12 characters long",
  "Mix upper and lower case letters",
  "Include a number and a symbol",
  "Not match your last 3 passwords",
];

export default function ChangePasswordPage() {
  const router = useRouter();
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [revokeOthers, setRevokeOthers] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function onSubmit() {
    setError(null);
    if (next.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }
    if (next !== confirm) {
      setError("New passwords do not match.");
      return;
    }
    setSaving(true);
    const result = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: revokeOthers,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to update your password.");
      return;
    }
    toast("Password updated");
    router.push("/profile");
    router.refresh();
  }

  return (
    <ConsoleShell
      variant="status"
      location="profile"
      breadcrumbs={[
        { label: "Workspace" },
        { label: "Profile", href: "/profile" },
        { label: "Password" },
      ]}
    >
      <PageTitle
        size={22}
        title="Change password"
        subtitle="Choose a new password. You'll stay signed in on this device."
        actions={
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Clock className="size-3" />
            Last changed Mar 4, 2024
          </span>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_336px]">
        <Panel className="p-5">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium">Change password</h2>
              <p className="text-[11px] text-muted-foreground">
                Enter your current password, then set a new one.
              </p>
            </div>
            <div className="h-px bg-border" />

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <LabelRow label="Current password" />
                <PasswordInput value={current} onChange={setCurrent} name="current-password" />
                <p className="text-[11px] text-muted-foreground">
                  Forgot it?{" "}
                  <Link href="/forgot" className="font-medium text-brand hover:underline">
                    Send a reset link
                  </Link>{" "}
                  to your email.
                </p>
              </div>

              <div className="space-y-1.5">
                <LabelRow label="New password" />
                <PasswordInput value={next} onChange={setNext} name="new-password" />
                <div className="space-y-1.5 pt-1">
                  <div className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <span
                        key={index}
                        className={
                          index <
                          [next.length >= 12, /[a-z]/.test(next) && /[A-Z]/.test(next), /\d/.test(next) && /[^A-Za-z0-9]/.test(next)].filter(Boolean).length
                            ? "h-[3px] flex-1 rounded-full bg-success"
                            : "h-[3px] flex-1 rounded-full bg-border"
                        }
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-medium text-success">
                    {next.length >= 12 ? "Strong · 12+ characters" : "Use at least 12 characters"}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 px-0.5">
                <p className="text-[11px] font-medium text-neutral-700">
                  Your new password must
                </p>
                <ul className="space-y-1">
                  {requirements.map((item, index) => {
                    const checks = [
                      next.length >= 12,
                      /[a-z]/.test(next) && /[A-Z]/.test(next),
                      /\d/.test(next) && /[^A-Za-z0-9]/.test(next),
                      false,
                    ];
                    return (
                    <li key={item} className="flex items-center gap-1.5 text-[11px]">
                      {checks[index] ? (
                        <CheckCircle2 className="size-3 text-success" />
                      ) : (
                        <Circle className="size-3 text-neutral-400" />
                      )}
                      <span
                        className={
                          checks[index] ? "text-neutral-700" : "text-muted-foreground"
                        }
                      >
                        {item}
                      </span>
                    </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-1.5">
                <LabelRow label="Confirm new password" />
                <PasswordInput value={confirm} onChange={setConfirm} name="confirm-password" />
                <p className="text-[11px] text-muted-foreground">
                  {confirm && confirm === next ? "Passwords match" : "Passwords must match"}
                </p>
              </div>

              {error ? (
                <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="h-px bg-border" />
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex flex-1 items-center gap-2 text-[12px] text-muted-foreground">
                <Checkbox
                  aria-label="Sign out all other sessions"
                  checked={revokeOthers}
                  onCheckedChange={(checked) => setRevokeOthers(checked === true)}
                />
                Sign out all other sessions
              </label>
              <Link
                href="/profile"
                className="inline-flex h-[30px] items-center justify-center rounded-[7px] border border-border bg-card px-2.5 text-[13px] font-medium hover:bg-muted"
              >
                Cancel
              </Link>
              <Btn
                variant="primary"
                height={30}
                onClick={onSubmit}
                disabled={saving}
              >
                {saving ? "Updating…" : "Update password"}
              </Btn>
            </div>
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-3 text-muted-foreground" />
              <p className="text-[12px] font-medium">Password hygiene</p>
            </div>
            <ul className="space-y-2">
              {[
                "Use a password manager and a unique password.",
                "Never reuse a password from another site.",
                "Change it again if you notice unusual activity.",
              ].map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground"
                >
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </ConsoleShell>
  );
}
