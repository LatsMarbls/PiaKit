"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Check, SwatchBook } from "lucide-react";
import { toast } from "sonner";
import { ConsoleShell } from "@/components/starter/console-shell";
import { Btn, PageTitle, Panel, Pill } from "@/components/starter/ui";
import { accentColours, preferencesThemes } from "@/modules/starter/data";
import { cn } from "@/lib/utils";
import { savePreferences } from "./actions";

function ThemePreview({
  theme,
}: {
  theme: (typeof preferencesThemes)[number];
}) {
  return (
    <div
      className="flex h-[112px] flex-col gap-1.5 p-2.5"
      style={{ backgroundColor: theme.main }}
    >
      <div className="flex items-center gap-1">
        <div className="flex gap-[3px]">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="size-1 rounded-full"
              style={{ backgroundColor: theme.border }}
            />
          ))}
        </div>
        <span
          className="h-1.5 flex-1 rounded-[2px]"
          style={{ backgroundColor: theme.nav }}
        />
      </div>
      <div className="flex flex-1 gap-1.5">
        <div
          className="flex w-[46px] flex-col gap-1 rounded-[5px] p-1.5"
          style={{ backgroundColor: theme.nav }}
        >
          <div className="flex items-center gap-1">
            <span className="size-2 rounded-[2px]" style={{ backgroundColor: theme.primary }} />
            <span className="h-[3px] w-[18px] rounded-full" style={{ backgroundColor: theme.border }} />
          </div>
          <span
            className="flex h-2 items-center rounded-[3px] px-1"
            style={{ backgroundColor: theme.main }}
          >
            <span className="h-[3px] w-5 rounded-full" style={{ backgroundColor: theme.text }} />
          </span>
          {[16, 22].map((width) => (
            <span key={width} className="flex h-2 items-center px-1">
              <span
                className="h-[3px] rounded-full"
                style={{ width, backgroundColor: theme.border }}
              />
            </span>
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-10 rounded-full" style={{ backgroundColor: theme.text }} />
            <span className="h-2 w-6 rounded-[3px]" style={{ backgroundColor: theme.primary }} />
          </div>
          {[32, 24].map((height) => (
            <div
              key={height}
              className="space-y-1 rounded-[5px] p-1.5"
              style={{ height, backgroundColor: theme.main, border: `1px solid ${theme.border}` }}
            >
              <span className="block h-1 w-full rounded-full" style={{ backgroundColor: theme.border }} />
              <span className="block h-1 w-[70%] rounded-full" style={{ backgroundColor: theme.border }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PreferencesView({
  initialTheme,
  initialAccent,
}: {
  initialTheme: string;
  initialAccent: string;
}) {
  const router = useRouter();
  const { setTheme: setNextTheme } = useTheme();
  const [theme, setTheme] = React.useState(initialTheme);
  const [accent, setAccent] = React.useState(initialAccent);
  const [saving, setSaving] = React.useState(false);

  const apply = React.useCallback(
    (nextTheme: string, nextAccent: string) => {
      const root = document.documentElement;
      if (nextTheme === "dark") {
        setNextTheme("dark");
        delete root.dataset.theme;
      } else if (nextTheme === "light") {
        setNextTheme("light");
        delete root.dataset.theme;
      } else {
        setNextTheme("light");
        root.dataset.theme = nextTheme;
      }
      const colour = accentColours.find((item) => item.name === nextAccent)?.value;
      if (colour) root.style.setProperty("--brand", colour);
      else root.style.removeProperty("--brand");
    },
    [setNextTheme]
  );

  React.useEffect(() => {
    apply(initialTheme, initialAccent);
  }, [apply, initialTheme, initialAccent]);

  async function persist(nextTheme: string, nextAccent: string) {
    setSaving(true);
    const result = await savePreferences({ theme: nextTheme, accent: nextAccent });
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast("Preferences saved");
    router.refresh();
  }

  function chooseTheme(next: string) {
    setTheme(next);
    apply(next, accent);
  }

  function chooseAccent(next: string) {
    setAccent(next);
    apply(theme, next);
  }

  const activeTheme = preferencesThemes.find((item) => item.id === theme) ?? preferencesThemes[0];

  return (
    <ConsoleShell
      variant="status"
      active="settings"
      location="preferences"
      breadcrumbs={[{ label: "Workspace" }, { label: "Preferences" }]}
    >
      <PageTitle
        size={20}
        title="Preferences"
        subtitle="Appearance of the admin console for your account · saved per admin, not per workspace"
        actions={
          <>
            <Btn
              variant="outline"
              height={34}
              radius={8}
              onClick={() => {
                setTheme("light");
                setAccent("Neutral");
                apply("light", "Neutral");
                void persist("light", "Neutral");
              }}
              disabled={saving}
            >
              Reset to Light
            </Btn>
            <Btn
              variant="primary"
              height={34}
              radius={8}
              onClick={() => void persist(theme, accent)}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save preferences"}
            </Btn>
          </>
        }
      />

      <Panel className="space-y-3.5 p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-[12px] font-medium">Console theme</h2>
            <p className="text-[12px] text-muted-foreground">
              The four themes in the library’s Colors page · neutral surfaces with a single
              primary. {activeTheme.name} is active.
            </p>
          </div>
          <Pill tone="success" size={18} className="gap-1">
            <span className="size-[5px] rounded-full bg-current" />
            {activeTheme.name} active
          </Pill>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {preferencesThemes.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseTheme(item.id)}
                className={cn(
                  "overflow-hidden rounded-[11px] border text-left transition-colors",
                  active ? "border-neutral-900 dark:border-neutral-100" : "border-border"
                )}
              >
                <div className="border-b border-border">
                  <ThemePreview theme={item} />
                </div>
                <div className="flex items-center gap-2 px-2.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{item.name}</p>
                    <p className="truncate text-[12px] text-muted-foreground">{item.note}</p>
                  </div>
                  <span
                    className={cn(
                      "flex size-[15px] shrink-0 items-center justify-center rounded-full border",
                      active ? "border-neutral-900 dark:border-neutral-100" : "border-border"
                    )}
                  >
                    {active ? (
                      <span className="size-[5px] rounded-full bg-neutral-900 dark:bg-neutral-100" />
                    ) : null}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel className="space-y-3 p-4">
        <div className="space-y-0.5">
          <h2 className="text-[12px] font-medium">Accent colour</h2>
          <p className="text-[12px] text-muted-foreground">
            Used for the active nav item, focus rings and the primary button.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {accentColours.map((item) => {
            const active = accent === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => chooseAccent(item.name)}
                className={cn(
                  "flex h-[30px] items-center gap-1.5 rounded-[7px] border px-1.5 text-[12px]",
                  active ? "border-neutral-900 dark:border-neutral-100" : "border-border"
                )}
              >
                <span
                  className="size-3.5 rounded-full"
                  style={{ backgroundColor: item.value }}
                />
                <span className="flex-1 text-left">{item.name}</span>
                {active ? <Check className="size-3" /> : null}
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel className="flex items-center gap-3.5 px-4 py-4">
        <SwatchBook className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-[11px] font-medium">Your theme is drawn from library tokens</p>
          <p className="text-[12px] text-muted-foreground">
            general/background, general/border, general/foreground and general/primary ·
            switching a theme rebinds these variables, it does not recolour layers by hand.
          </p>
        </div>
        <div className="flex gap-1.5">
          {["#171717", "#404040", "#737373", "#A3A3A3", "#E5E5E5", "#F5F5F5", "#EDE9FE", "#6D28D9", "#15803D", "#F0FDF4"].map(
            (colour) => (
              <span
                key={colour}
                className="size-[18px] rounded-[5px] border border-border"
                style={{ backgroundColor: colour }}
              />
            )
          )}
        </div>
      </Panel>
    </ConsoleShell>
  );
}
