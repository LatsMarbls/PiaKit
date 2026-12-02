"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Info, Mail } from "lucide-react";
import {
  AuthField,
  AuthInput,
  AuthNote,
  AuthShell,
  BackLink,
  BrandFootShield,
  FormHead,
  Stepper,
} from "@/components/starter/auth";
import { authClient } from "@/lib/auth-client";

const steps = [
  { title: "Confirm your email", body: "We send a reset link to the address on file." },
  { title: "Check your inbox", body: "Open the link and choose a new password." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

export default function ForgotPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/forgot/reset`,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to send a reset link.");
      return;
    }
    router.push(`/forgot/verify?email=${encodeURIComponent(email)}`);
  }

  return (
    <AuthShell
      headline="Get back into the console."
      body="Two short steps. Reset links are single-use and expire in one hour."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Reset links are rate-limited.</BrandFootShield>}
    >
      <form className="space-y-[22px]" onSubmit={submit}>
        <BackLink href="/login">Back to sign in</BackLink>

        <Stepper steps={["Email", "Check inbox", "New password"]} active={0} />

        <FormHead
          title="Reset your password"
          subtitle="Enter the email on your account. We'll send a secure reset link."
        />

        <AuthField label="Work email" hint="Only administrators can request a reset.">
          <AuthInput
            icon={Mail}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            aria-label="Work email"
            required
          />
        </AuthField>

        {error ? (
          <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || !email}
          className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>

        <AuthNote icon={Info}>
          For security we don’t reveal whether an account exists. If it does, a link is on its
          way.
        </AuthNote>
      </form>
    </AuthShell>
  );
}
