"use client";

import { Info, Mail } from "lucide-react";
import {
  AuthField,
  AuthInput,
  AuthLinkButton,
  AuthNote,
  AuthShell,
  BackLink,
  BrandFootShield,
  FormHead,
  Stepper,
} from "@/components/starter/auth";

const steps = [
  { title: "Confirm your email", body: "We send a 6-digit code to the address on file." },
  { title: "Enter the code", body: "Paste it from your inbox — it expires in 10 minutes." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

export default function ForgotPage() {
  return (
    <AuthShell
      headline="Get back into the console."
      body="Three short steps. Codes are single-use and expire in 10 minutes."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Codes are rate-limited to 5 attempts per hour.</BrandFootShield>}
    >
      <div className="space-y-[22px]">
        <BackLink href="/login">Back to sign in</BackLink>

        <Stepper steps={["Email", "Code", "New password"]} active={0} />

        <FormHead
          title="Reset your password"
          subtitle="Enter the email on your account. We'll send a 6-digit verification code."
        />

        <AuthField label="Work email" hint="Only administrators can request a reset.">
          <AuthInput
            icon={Mail}
            type="email"
            defaultValue="admin@acme.com"
            aria-label="Work email"
          />
        </AuthField>

        <AuthLinkButton href="/forgot/verify">Send verification code</AuthLinkButton>

        <AuthNote icon={Info}>
          For security we don’t reveal whether an account exists. If it does, a code is on its way.
        </AuthNote>
      </div>
    </AuthShell>
  );
}
