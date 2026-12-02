"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import {
  AuthField,
  AuthInput,
  AuthNote,
  AuthShell,
  BrandFootLinks,
  FormHead,
  PasswordInput,
} from "@/components/starter/auth";
import { Checkbox } from "@/components/ui/checkbox";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("dev@latsmarbls.com");
  const [password, setPassword] = React.useState("");
  const [rememberMe, setRememberMe] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await authClient.signIn.email({ email, password, rememberMe });
    setLoading(false);

    if (result.error) {
      setError(result.error.message ?? "Unable to sign in.");
      return;
    }

    if (result.data && "twoFactorRedirect" in result.data && result.data.twoFactorRedirect) {
      router.push("/login/mfa");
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
      <form className="space-y-[22px]" onSubmit={onSubmit}>
        <FormHead
          title="Sign in"
          subtitle="Use your work email to access the admin console."
        />

        <div className="space-y-4">
          <AuthField label="Work email">
            <AuthInput
              icon={Mail}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-label="Work email"
              required
            />
          </AuthField>

          <AuthField
            label="Password"
            aside={
              <Link
                href="/forgot"
                className="text-[11px] font-medium text-neutral-700 hover:text-foreground"
              >
                Forgot password?
              </Link>
            }
          >
            <PasswordInput
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </AuthField>
        </div>

        {error ? (
          <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-[12px] text-neutral-600">
            <Checkbox
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              aria-label="Keep me signed in"
            />
            Keep me signed in
          </label>
          <Link href="/forgot" className="text-[11px] font-medium text-neutral-700 hover:text-foreground">
            Need help?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <AuthNote icon={Lock}>
          No public sign-up. Accounts are created by an administrator.
        </AuthNote>
      </form>
    </AuthShell>
  );
}
