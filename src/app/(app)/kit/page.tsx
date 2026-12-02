import type { Metadata } from "next";
import {
  Bell,
  ChevronRight,
  Command,
  Mail,
  Plus,
  Search,
  Settings,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/patterns/page/page-header";
import { Panel } from "@/components/patterns/data/panel";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = { title: "Kit" };

const tones = [
  { tone: "neutral", label: "Neutral" },
  { tone: "success", label: "Active" },
  { tone: "warning", label: "Pending" },
  { tone: "danger", label: "Suspended" },
  { tone: "info", label: "Invited" },
  { tone: "brand", label: "Built-in" },
] as const;

const swatches = [
  ["Neutral 50", "#FAFAFA"],
  ["Neutral 100", "#F5F5F5"],
  ["Neutral 200", "#E5E5E5"],
  ["Neutral 400", "#A3A3A3"],
  ["Neutral 500", "#737373"],
  ["Neutral 700", "#404040"],
  ["Neutral 900", "#171717"],
  ["Neutral 950", "#0A0A0A"],
  ["Success", "#15803D"],
  ["Success soft", "#F0FDF4"],
  ["Warning", "#A16207"],
  ["Danger", "#DC2626"],
  ["Brand", "#6D28D9"],
  ["Brand soft", "#EDE9FE"],
];

export default function KitPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-4 px-5 py-4">
      <PageHeader
        title="Kit"
        subtitle="Phase 0-3 reference: tokens, primitives, shell, page framing and data views."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Buttons" description="Variants, sizes, icon slots and loading.">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Primary</Button>
            <Button size="sm" variant="secondary">
              Secondary
            </Button>
            <Button size="sm" variant="outline">
              Outline
            </Button>
            <Button size="sm" variant="ghost">
              Ghost
            </Button>
            <Button size="sm" variant="destructive">
              Destructive
            </Button>
            <Button size="sm" variant="link">
              Link
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="sm" disabled>
              <Spinner size="sm" />
              Loading
            </Button>
            <Button size="sm">
              <Plus data-icon="inline-start" />
              Create
            </Button>
          </div>
        </Panel>

        <Panel title="Status badges" description="One pill, six tones.">
          <div className="flex flex-wrap items-center gap-2">
            {tones.map((item) => (
              <StatusBadge key={item.tone} tone={item.tone}>
                {item.label}
              </StatusBadge>
            ))}
            <StatusBadge tone="success" dot>
              With dot
            </StatusBadge>
          </div>
        </Panel>

        <Panel title="Fields" description="Label, required marker, hint and invalid state.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Work email" required hint="Used for sign-in and receipts">
              <Input placeholder="you@company.com" />
            </Field>
            <Field label="Password" required error="Must be at least 12 characters">
              <Input type="password" defaultValue="short" aria-invalid />
            </Field>
            <Field label="Role" hint="Full access except billing">
              <Input defaultValue="Administrator" readOnly />
            </Field>
            <Field label="Search" orientation="horizontal">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8" placeholder="Search..." />
              </div>
            </Field>
          </div>
        </Panel>

        <Panel title="Chrome" description="Icon buttons, avatars, kbd and spinner.">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
              <IconButton icon={Search} label="Search" />
              <IconButton icon={Bell} label="Notifications" badge />
              <IconButton icon={Settings} label="Settings" />
              <IconButton icon={Trash2} label="Delete" variant="destructive" />
            </div>
            <div className="flex items-center gap-2">
              <Avatar className="size-6">
                <AvatarFallback className="bg-neutral-100 text-[10px]">JL</AvatarFallback>
              </Avatar>
              <Avatar className="size-8">
                <AvatarFallback className="bg-neutral-100 text-[11px]">OP</AvatarFallback>
              </Avatar>
              <Avatar className="size-11">
                <AvatarFallback className="bg-neutral-100 text-[13px]">MS</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
              <span className="ml-2">Command menu</span>
            </div>
            <Spinner />
            <Spinner size="lg" />
          </div>
        </Panel>

        <Panel title="Tokens" description="Colour roles used across the kit." className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {swatches.map(([name, hex]) => (
              <div key={name} className="space-y-1.5">
                <div
                  className="h-10 w-full rounded-md border border-border"
                  style={{ backgroundColor: hex }}
                />
                <div className="leading-tight">
                  <p className="text-[10px] font-medium text-foreground">{name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Layout primitives" description="Radii, elevation and type scale." className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              {[
                { label: "radius-sm · 6px", className: "rounded-sm" },
                { label: "radius-md · 8px", className: "rounded-md" },
                { label: "radius-lg · 10px", className: "rounded-lg" },
                { label: "radius-xl · 12px", className: "rounded-xl" },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex h-9 items-center justify-between border border-border bg-muted/50 px-3 text-[11px] ${item.className}`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="size-3 text-muted-foreground" />
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <p className="text-[22px] leading-7 font-medium">Page title 22</p>
              <p className="text-[13px] leading-5">Body 13 - default UI text</p>
              <p className="text-xs text-muted-foreground">Label 12 - secondary</p>
              <p className="text-[11px] text-muted-foreground">Hint 11 - tertiary</p>
              <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                Overline 10
              </p>
              <p className="flex items-center gap-1.5 pt-2 text-xs text-muted-foreground">
                <Command className="size-3.5" /> Shortcuts use the Kbd primitive
                <Mail className="size-3.5" />
              </p>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
