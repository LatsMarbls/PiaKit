"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { applyAccent } from "@/lib/theme";

export function ThemePreference({ theme, accent }: { theme: string; accent: string }) {
  const { setTheme } = useTheme();

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      setTheme("dark");
      delete root.dataset.theme;
    } else if (theme === "slate" || theme === "zinc") {
      setTheme("light");
      root.dataset.theme = theme;
    } else {
      setTheme("light");
      delete root.dataset.theme;
    }

    applyAccent(accent);
  }, [accent, setTheme, theme]);

  return null;
}
