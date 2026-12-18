"use client";

import MetricDeltaDefault, { MetricDeltaStates } from "@helvane/ui/charts/metric-delta/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function MetricDeltaQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [loading, setLoading] = useState(false);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Metric Delta</h1>
        <div className="flex gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setLoading(!loading)}>{loading ? "Loading" : "Loaded"}</Toggle>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 pb-24">
        <MetricDeltaDefault state={loading ? "loading" : undefined} />
        <MetricDeltaStates />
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
