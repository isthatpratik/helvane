"use client";

import PlanMatrixDefault from "@helvane/ui/blocks/plan-matrix/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function PlanMatrixDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Plan Matrix</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <PlanMatrixDefault />
      </div>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
