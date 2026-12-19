"use client";

import CapsuleBarsDefault from "@helvane/ui/charts/capsule-bars/examples/default";

export default function CapsuleBarsDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2 md:items-start">
        <section className="rounded-card border border-border bg-surface p-6">
          <CapsuleBarsDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <CapsuleBarsDefault
            title="Failed builds, last 7 days"
            unit="failed builds"
            defaultActiveId="thu"
            height={120}
            data={[
              { id: "fri", label: "Fri", name: "Friday, Dec 11", value: 12 },
              { id: "sat", label: "Sat", name: "Saturday, Dec 12", value: 0 },
              { id: "sun", label: "Sun", name: "Sunday, Dec 13", value: 1 },
              { id: "mon", label: "Mon", name: "Monday, Dec 14", value: 9 },
              { id: "tue", label: "Tue", name: "Tuesday, Dec 15", value: 23 },
              { id: "wed", label: "Wed", name: "Wednesday, Dec 16", value: 7 },
              { id: "thu", label: "Thu", name: "Thursday, Dec 17", value: 31 },
            ]}
          />
        </section>
      </div>
    </div>
  );
}

