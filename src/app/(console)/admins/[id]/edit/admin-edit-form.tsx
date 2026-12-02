"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, formatPhone, LabelRow, PageTitle, Panel, PhoneInput, Pill, StarterAvatar } from "@/components/starter/ui";
import { updateAdminProfile } from "../../actions";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function AdminEditForm({
  admin,
}: {
  admin: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    roleName: string;
    image: string | null;
    createdLabel: string;
  };
}) {
  const router = useRouter();
  const [firstName, ...rest] = admin.name.split(" ");
  const [first, setFirst] = React.useState(firstName ?? "");
  const [lastName, setLastName] = React.useState(rest.join(" "));
  const [email, setEmail] = React.useState(admin.email);
  const [phone, setPhone] = React.useState(formatPhone(admin.phone ?? ""));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function save() {
    setError(null);
    setSaving(true);
    const result = await updateAdminProfile(admin.id, {
      firstName: first,
      lastName,
      email,
      phone,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast("Admin updated");
    router.push(`/admins/${admin.id}`);
    router.refresh();
  }

  return (
    <ConsoleShell
      variant="status"
      active="admins"
      breadcrumbs={[
        { label: "Access control" },
        { label: "Admin", href: "/admins" },
        { label: admin.name, href: `/admins/${admin.id}` },
        { label: "Edit" },
      ]}
    >
      <PageTitle
        size={22}
        title="Edit admin"
        subtitle="Update the account name, contact details and profile photo."
        actions={
          <Pill tone="neutral">
            Admin since {admin.createdLabel}
          </Pill>
        }
      />

      <Panel className="p-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium">Profile details</h2>
              <p className="text-[11px] text-muted-foreground">
                How this admin appears to teammates.
              </p>
            </div>
            <Pill tone="success">Verified email</Pill>
          </div>
          <div className="h-px bg-border" />

          <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
            <div className="w-[150px] shrink-0 space-y-2.5">
              <StarterAvatar
                initials={initials(`${first} ${lastName}`) || "AD"}
                size={64}
                image={admin.image}
              />
              <p className="text-[11px] leading-4 text-muted-foreground">
                Profile photos are managed by the admin from their own profile.
              </p>
            </div>

            <div className="min-w-0 flex-1 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <LabelRow label="First name" />
                  <input
                    value={first}
                    onChange={(event) => setFirst(event.target.value)}
                    className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <LabelRow label="Last name" />
                  <input
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <LabelRow label="Email address" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <LabelRow label="Mobile number" />
                  <PhoneInput
                    value={phone}
                    onChange={setPhone}
                    placeholder="+63 9999999999"
                    aria-label="Mobile number"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <LabelRow label="Role" />
                <input
                  value={admin.roleName}
                  disabled
                  className="h-8 w-full rounded-[7px] border border-border bg-muted px-2.5 text-[12px] text-muted-foreground outline-none"
                />
                <p className="text-[10px] text-muted-foreground">
                  Roles are assigned when the account is created.
                </p>
              </div>
            </div>
          </div>

          {error ? (
            <p className="rounded-lg bg-destructive-soft px-2.5 py-2 text-[11px] text-destructive">
              {error}
            </p>
          ) : null}

          <div className="h-px bg-border" />
          <div className="flex flex-wrap items-center gap-2">
            <p className="flex-1 text-[11px] text-muted-foreground">
              Changes apply the next time this admin signs in.
            </p>
            <Link
              href={`/admins/${admin.id}`}
              className="inline-flex h-[30px] items-center justify-center rounded-[7px] border border-border bg-card px-2.5 text-[13px] font-medium hover:bg-muted"
            >
              Cancel
            </Link>
            <Btn variant="primary" height={30} onClick={save} disabled={saving || !first.trim()}>
              {saving ? "Saving…" : "Save changes"}
            </Btn>
          </div>
        </div>
      </Panel>
    </ConsoleShell>
  );
}
