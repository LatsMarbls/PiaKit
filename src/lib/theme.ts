"use client";

import { accentColours } from "@/modules/starter/data";

function readableForeground(hex: string) {
  const value = hex.replace("#", "");
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.6 ? "#171717" : "#ffffff";
}

export function applyAccent(accent: string) {
  const root = document.documentElement;
  const colour = accentColours.find((item) => item.name === accent)?.value ?? "#171717";
  root.style.setProperty("--brand", colour);
  root.style.setProperty("--ring", colour);
  root.style.setProperty("--primary", colour);
  root.style.setProperty("--primary-foreground", readableForeground(colour));
  root.style.setProperty("--brand-soft", `color-mix(in srgb, ${colour} 14%, transparent)`);
}

export function clearAccent() {
  const root = document.documentElement;
  root.style.removeProperty("--brand");
  root.style.removeProperty("--ring");
  root.style.removeProperty("--primary");
  root.style.removeProperty("--primary-foreground");
  root.style.removeProperty("--brand-soft");
}
