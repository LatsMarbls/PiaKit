export type PermissionRole = "sa" | "ad" | "su" | "vw";

export const roleMeta: Record<
  PermissionRole,
  { label: string; short: string; className: string }
> = {
  sa: { label: "Super Admin", short: "SA", className: "bg-brand-soft text-brand" },
  ad: { label: "Admin", short: "AD", className: "bg-muted text-neutral-600" },
  su: { label: "Support", short: "SU", className: "bg-muted text-neutral-600" },
  vw: { label: "Viewer", short: "VW", className: "bg-muted text-neutral-600" },
};

export const preferencesThemes = [
  {
    id: "light",
    name: "Light",
    note: "Default · white surfaces, black primary actions",
    nav: "#FAFAFA",
    main: "#FFFFFF",
    border: "#E5E5E5",
    text: "#171717",
    primary: "#171717",
  },
  {
    id: "dark",
    name: "Dark",
    note: "Low-light console · same layout, inverted surfaces",
    nav: "#141414",
    main: "#0A0A0A",
    border: "#262626",
    text: "#FAFAFA",
    primary: "#FAFAFA",
  },
  {
    id: "slate",
    name: "Slate",
    note: "Cool grey surfaces for long review sessions",
    nav: "#F1F5F9",
    main: "#F8FAFC",
    border: "#E2E8F0",
    text: "#0F172A",
    primary: "#0F172A",
  },
  {
    id: "zinc",
    name: "Zinc",
    note: "Softer neutrals, warmer than Slate",
    nav: "#F4F4F5",
    main: "#FAFAFA",
    border: "#E4E4E7",
    text: "#18181B",
    primary: "#18181B",
  },
] as const;

export const accentColours = [
  { name: "Neutral", value: "#171717" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Violet", value: "#6D28D9" },
  { name: "Emerald", value: "#10B981" },
  { name: "Rose", value: "#F43F5E" },
  { name: "Amber", value: "#F59E0B" },
] as const;
