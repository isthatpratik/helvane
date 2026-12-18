"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/feature-bento/examples/default".
import FeatureBentoDefault from "@helvane/ui/blocks/feature-bento/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function FeatureBentoDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [numbered, setNumbered] = useState(true);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8">
        <h1 className="title-4">Feature Bento</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setNumbered(!numbered)}>{numbered ? "Numbers on" : "Numbers off"}</Toggle>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <FeatureBentoDefault numbered={numbered} />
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
