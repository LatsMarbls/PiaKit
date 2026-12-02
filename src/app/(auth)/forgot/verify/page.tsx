"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import {
  AuthLinkButton,
  AuthShell,
  BackLink,
  BrandFootShield,
  FormHead,
  Stepper,
} from "@/components/starter/auth";
import { Btn } from "@/components/starter/ui";
import { authClient } from "@/lib/auth-client";

const steps = [
  { title: "Confirm your email", body: "We send a reset link to the address on file." },
  { title: "Check your inbox", body: "Open the link and choose a new password." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

export default function VerifyPage() {
  return (
    <AuthShell
      headline="Get back into the console."
      body="Two short steps. Reset links are single-use and expire in one hour."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Reset links are rate-limited.</BrandFootShield>}
    >
      <React.Suspense fallback={<p className="text-[12px] text-muted-foreground">Loading…</p>}>
        <VerifyContent />
      </React.Suspense>
    </AuthShell>
  );
}

function VerifyContent() {
  const params = useSearchParams();
  const email = params.get("email") ?? "your email";
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function resend() {
    setError(null);
    setLoading(true);
    const result = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/forgot/reset`,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to resend the link.");
      return;
    }
    setSent(true);
  }

  return (
    <>
      <div className="space-y-[22px]">
        <BackLink href="/forgot">Use a different email</BackLink>

        <Stepper steps={["Email", "Check inbox", "New password"]} active={1} />

        <span className="flex size-11 items-center justify-center rounded-[11px] bg-muted text-neutral-700">
          <MailCheck className="size-5" />
        </span>

        <FormHead
          title="Check your inbox"
          subtitle={`We sent a password reset link to ${email}. Open it to choose a new password.`}
        />

        <AuthLinkButton href={`mailto:${email}`} icon={false}>
          Open email app
        </AuthLinkButton>

        {error ? (
          <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
            {error}
          </p>
        ) : null}

        <div className="space-y-2.5 text-[11px]">
          <p className="text-muted-foreground">
            {sent ? "A new link has been sent." : "Didn’t get the email?"}
          </p>
          <Btn
            variant="outline"
            height={32}
            radius={7}
            onClick={() => void resend()}
            disabled={loading}
          >
            {loading ? "Sending…" : "Resend reset link"}
          </Btn>
        </div>
      </div>
    </>
  );
}
