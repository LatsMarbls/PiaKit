"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { accentColours } from "@/modules/starter/data";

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

    const colour = accentColours.find((item) => item.name === accent)?.value;
    if (colour) root.style.setProperty("--brand", colour);
    else root.style.removeProperty("--brand");
  }, [accent, setTheme, theme]);

  return null;
}
