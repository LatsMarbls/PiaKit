"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AuthField,
  FormHead,
  PasswordInput,
  PasswordStrength,
  Requirements,
} from "@/components/starter/auth";
import { Pill, StarterAvatar } from "@/components/starter/ui";
import { acceptInvite } from "./actions";

export function AcceptInviteForm({
  token,
  name,
  email,
  roleName,
  inviterName,
}: {
  token: string;
  name: string;
  email: string;
  roleName: string;
  inviterName: string;
}) {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    const result = await acceptInvite(token, password);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <form className="space-y-[22px]" onSubmit={onSubmit}>
      <div className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3">
        <StarterAvatar initials={initials || "A"} size={34} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-medium">{name}</p>
          <p className="truncate text-[12px] text-muted-foreground">
            {email} · {roleName}
          </p>
        </div>
        <Pill tone="warning">Invited</Pill>
      </div>

      <FormHead
        size={24}
        title="Set your password"
        subtitle="Choose a password to finish setting up your account. Your email is already verified."
      />

      <div className="space-y-3.5">
        <div className="space-y-[7px]">
          <AuthField label="New password">
            <PasswordInput
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              icon="none"
            />
          </AuthField>
          <PasswordStrength filled={password.length >= 12 ? 4 : password.length >= 8 ? 3 : 1} />
          <Requirements checked={password.length >= 12 ? 3 : password.length > 0 ? 1 : 0} />
        </div>

        <AuthField label="Confirm password">
          <PasswordInput
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            icon="none"
          />
        </AuthField>
      </div>

      {error ? (
        <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving || password.length < 12}
        className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
      >
        {saving ? "Creating account…" : "Create account"}
      </button>

      <p className="text-center text-[11px] text-muted-foreground">
        Invited by {inviterName}. This link works once and expires after 7 days.
      </p>
    </form>
  );
}
