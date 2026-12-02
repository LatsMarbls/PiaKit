"use client";

import Link from "next/link";
import { ArrowRight, Smartphone } from "lucide-react";
import {
  AuthShell,
  BackLink,
  BrandFootLinks,
  FormHead,
  OtpInput,
} from "@/components/starter/auth";

export default function MfaPage() {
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
          subtitle="Enter the 6-digit code from your authenticator app for admin@acme.com."
        />

        <OtpInput defaultValue="849" />

        <Link
          href="/profile"
          className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Verify and continue
          <ArrowRight className="size-3.5" />
        </Link>

        <div className="space-y-2.5 text-[11px] text-muted-foreground">
          <p>Didn’t get a prompt? Resend in 00:24</p>
          <div className="h-8" />
        </div>
      </div>
    </AuthShell>
  );
}
