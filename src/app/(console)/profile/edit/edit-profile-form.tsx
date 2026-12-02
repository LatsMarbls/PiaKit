"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { ConsoleShell } from "@/components/starter/console-shell";
import { SecurityCard } from "@/components/starter/security-card";
import { Btn, LabelRow, PageTitle, Panel, Pill, StarterAvatar } from "@/components/starter/ui";
import { removeAvatar, updateProfile, uploadAvatar } from "../actions";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function EditProfileForm({
  admin,
}: {
  admin: {
    name: string;
    email: string;
    image: string | null;
    createdLabel: string;
    mfaEnabled: boolean;
    phone: string | null;
  };
}) {
  const router = useRouter();
  const [firstName, ...rest] = admin.name.split(" ");
  const [lastName, setLastName] = React.useState(rest.join(" "));
  const [first, setFirst] = React.useState(firstName ?? "");
  const [email, setEmail] = React.useState(admin.email);
  const [phone, setPhone] = React.useState(admin.phone ?? "");
  const [image, setImage] = React.useState(admin.image);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const data = new FormData();
    data.set("avatar", file);
    const result = await uploadAvatar(data);
    setUploading(false);
    event.target.value = "";
    if (result.error) {
      setError(result.error);
      return;
    }
    setImage(result.image ?? null);
    toast("Photo updated");
    router.refresh();
  }

  async function onRemove() {
    const result = await removeAvatar();
    if (result.error) {
      setError(result.error);
      return;
    }
    setImage(null);
    toast("Photo removed");
    router.refresh();
  }

  async function onSave() {
    setError(null);
    setSaving(true);
    const result = await updateProfile({ firstName: first, lastName, email, phone });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast("Profile saved");
    router.push("/profile");
    router.refresh();
  }

  return (
    <ConsoleShell
      variant="status"
      location="profile"
      breadcrumbs={[
        { label: "Workspace" },
        { label: "Profile", href: "/profile" },
        { label: "Edit" },
      ]}
    >
      <PageTitle
        size={22}
        title="Edit profile"
        subtitle="Update your name, contact details and profile photo."
        actions={
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Clock className="size-3" />
            Admin since {admin.createdLabel}
          </span>
        }
      />

      <Panel className="p-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[13px] font-medium">Profile details</h2>
              <p className="text-[11px] text-muted-foreground">
                How your name and contact details appear to teammates.
              </p>
            </div>
            <Pill tone="success" className="h-4 gap-1 text-[10px]">
              Verified email
            </Pill>
          </div>
          <div className="h-px bg-border" />

          <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
            <div className="w-[150px] shrink-0 space-y-2.5">
              <StarterAvatar
                initials={initials(`${first} ${lastName}`) || "A"}
                size={64}
                image={image}
              />
              <div className="flex items-center gap-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={onFile}
                />
                <Btn
                  variant="outline"
                  height={30}
                  radius={7}
                  className="gap-1 px-2 text-[12px]"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  <Upload className="size-3" />
                  {uploading ? "Uploading…" : "Upload"}
                </Btn>
                <Btn
                  variant="outline"
                  height={30}
                  radius={7}
                  className="px-2 text-[12px]"
                  onClick={onRemove}
                  disabled={!image}
                  aria-label="Remove photo"
                >
                  <Trash2 className="size-3" />
                </Btn>
              </div>
              <p className="text-[11px] leading-4 text-muted-foreground">
                JPG or PNG, up to 2 MB. Square works best.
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
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+1 (415) 555-0134"
                    className="h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring"
                  />
                </div>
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
              Changes apply to your next sign-in everywhere.
            </p>
            <Link
              href="/profile"
              className="inline-flex h-[30px] items-center justify-center rounded-[7px] border border-border bg-card px-2.5 text-[13px] font-medium hover:bg-muted"
            >
              Cancel
            </Link>
            <Btn
              variant="primary"
              height={30}
              onClick={onSave}
              disabled={saving || !first.trim()}
            >
              {saving ? "Saving…" : "Save changes"}
            </Btn>
          </div>
        </div>
      </Panel>

      <SecurityCard initialMfaEnabled={admin.mfaEnabled} />
    </ConsoleShell>
  );
}
