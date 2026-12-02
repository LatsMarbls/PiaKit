import { BadgeCheck } from "lucide-react";
import { Panel, StarterAvatar } from "@/components/starter/ui";
import { SecurityCard } from "@/components/starter/security-card";

export type ProfileAdmin = {
  name: string;
  email: string;
  roleName: string;
  image?: string | null;
  phone?: string | null;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function ProfileSections({
  admin,
  mfaEnabled,
  passwordChangedLabel,
}: {
  admin: ProfileAdmin;
  mfaEnabled?: boolean;
  passwordChangedLabel?: string;
}) {
  const [firstName, ...rest] = admin.name.split(" ");
  const fields = [
    { label: "First name", value: firstName },
    { label: "Last name", value: rest.join(" ") || "—" },
    { label: "Email address", value: admin.email, verified: true },
    { label: "Mobile number", value: admin.phone || "Not set", verified: Boolean(admin.phone) },
  ];
  return (
    <div className="space-y-4">
      <Panel className="p-5">
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[13px] font-medium">Profile details</h2>
            <p className="text-[11px] text-muted-foreground">
              How your name and contact details appear to teammates.
            </p>
          </div>
          <div className="h-px bg-border" />
          <div className="flex flex-col gap-5 sm:flex-row sm:gap-7">
            <div className="w-[160px] shrink-0 space-y-2">
              <StarterAvatar initials={initials(admin.name)} size={80} image={admin.image} />
              <p className="text-[11px] text-muted-foreground">JPG or PNG, up to 2 MB.</p>
            </div>
            <div className="min-w-0 flex-1 space-y-[18px]">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                {fields.slice(0, 2).map((field) => (
                  <div key={field.label} className="space-y-1.5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {field.label}
                    </p>
                    <p className="text-[13px] font-medium">{field.value}</p>
                  </div>
                ))}
              </div>
              <div className="h-px bg-border-subtle" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                {fields.slice(2).map((field) => (
                  <div key={field.label} className="space-y-1.5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {field.label}
                    </p>
                    <p className="flex items-center gap-1.5 text-[13px] font-medium">
                      {field.value}
                      {field.verified ? (
                        <BadgeCheck className="size-3 text-success" />
                      ) : null}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <SecurityCard initialMfaEnabled={mfaEnabled} passwordChangedLabel={passwordChangedLabel} />
    </div>
  );
}
