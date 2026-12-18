"use client";

import TickMeterDefault from "@helvane/ui/charts/tick-meter/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function TickMeterDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Tick Meter</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <TickMeterDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <TickMeterDefault
            title="Storage by region"
            format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 0 }}
            rows={[
              { id: "fra", label: "Frankfurt (fra1)", value: 412, limit: 500 },
              { id: "iad", label: "Washington, D.C. (iad1)", value: 96, limit: 500 },
              { id: "sin", label: "Singapore (sin1)", value: 0, limit: 250, note: "No data stored yet" },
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
