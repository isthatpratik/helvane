"use client";

import TickMeterDefault from "@helvane/ui/charts/tick-meter/examples/default";

export default function TickMeterDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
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
    </div>
  );
}

