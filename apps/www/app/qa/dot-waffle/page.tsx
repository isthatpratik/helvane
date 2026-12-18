"use client";

import DotWaffleDefault from "@helvane/ui/charts/dot-waffle/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function DotWaffleDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Dot Waffle</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <DotWaffleDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <DotWaffleDefault
            title="Builds by result, this week"
            size={140}
            format={{ maximumFractionDigits: 0 }}
            data={[
              { id: "cached", label: "Restored from cache", value: 1482 },
              { id: "built", label: "Built", value: 913 },
              { id: "skipped", label: "Skipped", value: 14 },
            ]}
          />
        </section>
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
