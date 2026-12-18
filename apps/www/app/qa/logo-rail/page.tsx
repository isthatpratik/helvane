"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/logo-rail/examples/default".
import LogoRailDefault from "@helvane/ui/blocks/logo-rail/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function LogoRailDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8">
        <h1 className="title-4">Logo Rail</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-32">
        <LogoRailDefault />
        <LogoRailDefault marquee label="As a marquee: it pauses on hover, on focus and with the control" />
      </div>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
