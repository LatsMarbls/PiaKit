"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Smartphone } from "lucide-react";
import {
  AuthShell,
  BackLink,
  BrandFootLinks,
  FormHead,
  OtpInput,
} from "@/components/starter/auth";
import { authClient } from "@/lib/auth-client";

export default function MfaPage() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function verify() {
    setError(null);
    setLoading(true);
    const result = await authClient.twoFactor.verifyTotp({ code });
    setLoading(false);
    if (result.error) {
      setError(result.error.message ?? "That code was not valid.");
      return;
    }
    router.push("/admins");
    router.refresh();
  }

  return (
    <AuthShell
      headline="The back office your team stops complaining about."
      body="One place for people, billing, activity and permissions — with the audit trail compliance keeps asking for."
      headlineSize={34}
      brandBlock={{
        type: "features",
        items: [
          "Role-based access for every team",
          "Audit log on every action",
          "MFA and recovery codes built in",
        ],
      }}
      brandFoot={<BrandFootLinks />}
    >
      <div className="space-y-[22px]">
        <BackLink href="/login">Back to sign in</BackLink>

        <span className="flex size-11 items-center justify-center rounded-[11px] bg-muted text-neutral-700">
          <Smartphone className="size-5" />
        </span>

        <FormHead
          title="Two-factor authentication"
          subtitle="Enter the 6-digit code from your authenticator app."
        />

        <OtpInput label="Authentication code" value={code} onChange={setCode} />

        {error ? (
          <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => void verify()}
          disabled={loading || code.length < 6}
          className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {loading ? "Verifying…" : "Verify and continue"}
          <ArrowRight className="size-3.5" />
        </button>

        <p className="text-[11px] text-muted-foreground">
          Lost your authenticator? Sign in with a recovery code or contact a Super Admin.
        </p>
      </div>
    </AuthShell>
  );
}
