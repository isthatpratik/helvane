"use client";

import ActivityGridDefault from "@helvane/ui/charts/activity-grid/examples/default";

/** Eight weeks of incident counts, ending 2026-12-18. Fixed values, so the render is repeatable. */
const COUNTS = [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 3, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 5, 1, 0, 0, 0];
const INCIDENTS = COUNTS.map((value, i) => ({ date: new Date(Date.UTC(2026, 9, 24) + i * 86_400_000).toISOString().slice(0, 10), value }));

export default function ActivityGridDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <ActivityGridDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <ActivityGridDefault title="Incidents per day, last 8 weeks" unit={["incident", "incidents"]} data={INCIDENTS} weekStart={0} />
        </section>
      </div>
    </div>
  );
}

