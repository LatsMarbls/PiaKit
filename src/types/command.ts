import type { LucideIcon } from "lucide-react";

export type CommandDefinition = {
  id: string;
  label: string;
  group: string;
  icon: LucideIcon;
  href: string;
  keywords?: string;
};
