"use client";

import ActivityGridDefault from "@helvane/ui/charts/activity-grid/examples/default";
import { useState } from "react";

/** Eight weeks of incident counts, ending 2026-12-18. Fixed values, so the render is repeatable. */
const COUNTS = [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 3, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 5, 1, 0, 0, 0];
const INCIDENTS = COUNTS.map((value, i) => ({ date: new Date(Date.UTC(2026, 9, 24) + i * 86_400_000).toISOString().slice(0, 10), value }));

type Theme = "light" | "dark";

export default function ActivityGridDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Activity Grid</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <ActivityGridDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <ActivityGridDefault title="Incidents per day, last 8 weeks" unit={["incident", "incidents"]} data={INCIDENTS} weekStart={0} />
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
