"use client";

import GappedDonutDefault from "@helvane/ui/charts/gapped-donut/examples/default";

export default function GappedDonutDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <GappedDonutDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <GappedDonutDefault
            title="Build minutes, three stages"
            data={[
              { id: "build", label: "Build", value: 14206 },
              { id: "test", label: "Unit tests", value: 9871 },
              { id: "upload", label: "Upload assets", value: 412 },
            ]}
            size={160}
          />
        </section>
      </div>
    </div>
  );
}

