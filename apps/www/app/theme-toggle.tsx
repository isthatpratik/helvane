"use client";

import { Moon, Sun } from "runeicons-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const KEY = "hv-theme";

const systemTheme = (): Theme => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/**
 * Two-state theme switch. It shows the opposite of what you see. Picking the system's own
 * theme clears the stored choice, so the site follows the system again.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const sync = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      const next = event.newValue === "light" || event.newValue === "dark" ? event.newValue : systemTheme();
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      if (next === systemTheme()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-8 pointer-coarse:size-11 place-items-center rounded-full text-fg-muted transition-[color,background-color,transform] duration-200 ease-standard hover:bg-tone-neutral-fill hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
    >
      <span aria-hidden className="inline-flex">
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </span>
    </button>
  );
}
