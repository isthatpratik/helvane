"use client";

import ArcGaugeDefault from "@helvane/ui/charts/arc-gauge/examples/default";

export default function ArcGaugeDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <ArcGaugeDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <ArcGaugeDefault segments={12} size={200} thickness={10} />
        </section>
      </div>
    </div>
  );
}

