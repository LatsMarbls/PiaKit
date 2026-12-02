"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AuthField,
  AuthShell,
  BrandFootShield,
  FormHead,
  PasswordInput,
  PasswordStrength,
  Requirements,
  Stepper,
} from "@/components/starter/auth";
import { authClient } from "@/lib/auth-client";

const steps = [
  { title: "Confirm your email", body: "We send a reset link to the address on file." },
  { title: "Check your inbox", body: "Open the link and choose a new password." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!token) {
      setError("This reset link is missing its token. Request a new link.");
      return;
    }
    if (password.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const result = await authClient.resetPassword({ newPassword: password, token });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to reset your password.");
      return;
    }
    router.push("/login");
  }

  return (
    <form className="space-y-[22px]" onSubmit={submit}>
      <Stepper steps={["Email", "Check inbox", "New password"]} active={2} />

      <FormHead
        title="Set a new password"
        subtitle="Choose a password you haven't used before."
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

        <AuthField label="Confirm new password">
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
        disabled={loading || password.length < 12}
        className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {loading ? "Updating…" : "Reset password and sign in"}
      </button>

      <p className="text-[11px] text-muted-foreground">
        All other sessions will be signed out.
      </p>
    </form>
  );
}

export default function ResetPage() {
  return (
    <AuthShell
      headline="Get back into the console."
      body="Two short steps. Reset links are single-use and expire in one hour."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Reset links are rate-limited.</BrandFootShield>}
    >
      <React.Suspense fallback={<p className="text-[12px] text-muted-foreground">Loading…</p>}>
        <ResetForm />
      </React.Suspense>
    </AuthShell>
  );
}
