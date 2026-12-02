"use client";

import { Pencil } from "lucide-react";
import {
  AuthLinkButton,
  AuthShell,
  BackLink,
  BrandFootShield,
  FormHead,
  OtpInput,
  Stepper,
} from "@/components/starter/auth";
import { Btn } from "@/components/starter/ui";

const steps = [
  { title: "Confirm your email", body: "We send a 6-digit code to the address on file." },
  { title: "Enter the code", body: "Paste it from your inbox — it expires in 10 minutes." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

export default function VerifyPage() {
  return (
    <AuthShell
      headline="Get back into the console."
      body="Three short steps. Codes are single-use and expire in 10 minutes."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Codes are rate-limited to 5 attempts per hour.</BrandFootShield>}
    >
      <div className="space-y-[22px]">
        <BackLink href="/forgot">Use a different email</BackLink>

        <Stepper steps={["Email", "Code", "New password"]} active={1} />

        <FormHead
          title="Enter the verification code"
          subtitle="We sent a 6-digit code to admin@acme.com. It expires in 10 minutes."
        />

        <OtpInput defaultValue="849" label="Verification code" />

        <AuthLinkButton href="/forgot/reset">Verify code</AuthLinkButton>

        <div className="space-y-2.5 text-[11px]">
          <p className="text-muted-foreground">Didn’t get the email? Resend in 00:24</p>
          <Btn variant="outline" height={32} radius={7} className="gap-1.5">
            <Pencil className="size-3" />
            Change email address
          </Btn>
        </div>
      </div>
    </AuthShell>
  );
}
