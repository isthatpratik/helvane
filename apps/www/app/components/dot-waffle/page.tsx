"use client";

import DotWaffleDefault from "@helvane/ui/charts/dot-waffle/examples/default";

export default function DotWaffleDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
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
    </div>
  );
}

