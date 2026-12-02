"use client";

import {
  AuthField,
  AuthLinkButton,
  AuthShell,
  BrandFootShield,
  FormHead,
  PasswordInput,
  PasswordStrength,
  Requirements,
  Stepper,
} from "@/components/starter/auth";

const steps = [
  { title: "Confirm your email", body: "We send a 6-digit code to the address on file." },
  { title: "Enter the code", body: "Paste it from your inbox — it expires in 10 minutes." },
  { title: "Set a new password", body: "Pick something you haven't used before." },
];

export default function ResetPage() {
  return (
    <AuthShell
      headline="Get back into the console."
      body="Three short steps. Codes are single-use and expire in 10 minutes."
      headlineSize={28}
      brandBlock={{ type: "steps", items: steps }}
      brandFoot={<BrandFootShield>Codes are rate-limited to 5 attempts per hour.</BrandFootShield>}
    >
      <div className="space-y-[22px]">
        <Stepper steps={["Email", "Code", "New password"]} active={2} />

        <FormHead
          title="Set a new password"
          subtitle="Your code was verified. Choose a password you haven't used before."
        />

        <div className="space-y-3.5">
          <div className="space-y-[7px]">
            <AuthField label="New password">
              <PasswordInput defaultValue="password1234" icon="none" />
            </AuthField>
            <PasswordStrength filled={4} />
            <Requirements checked={3} />
          </div>

          <AuthField label="Confirm new password" hint="Passwords match">
            <PasswordInput defaultValue="password1234" icon="none" />
          </AuthField>
        </div>

        <div className="space-y-3">
          <AuthLinkButton href="/login" icon={false}>
            Reset password and sign in
          </AuthLinkButton>
          <p className="text-[11px] text-muted-foreground">
            All other sessions will be signed out.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
