"use client";

import { KEYS, useHydrated, useStored, writeStored } from "@/lib/store";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const hydrated = useHydrated();
  const theme = useStored<"light" | "dark" | null>(KEYS.theme, null);
  const isDark =
    hydrated && (theme ? theme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);

  function toggle() {
    const next = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    writeStored(KEYS.theme, next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-9 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
