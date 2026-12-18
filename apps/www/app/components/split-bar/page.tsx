"use client";

import SplitBarDefault from "@helvane/ui/charts/split-bar/examples/default";

export default function SplitBarDefaultQA() {
  return (
    <div data-slot="demo" className="pt-8">
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6">
          <SplitBarDefault />
        </section>
        <section className="rounded-card border border-border bg-surface p-6">
          <SplitBarDefault
            title="Monthly cost by service"
            totalLabel="this month"
            categoryHeader="Service"
            valueHeader="Cost"
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
            data={[
              { id: "compute", label: "Compute", value: 18240 },
              { id: "egress", label: "Bandwidth and egress", value: 6410 },
              { id: "storage", label: "Object storage", value: 3120 },
              { id: "db", label: "Managed Postgres", value: 2890 },
              { id: "logs", label: "Log retention", value: 940 },
              { id: "dns", label: "DNS", value: 212 },
              { id: "certs", label: "Certificates", value: 48 },
              { id: "support", label: "Support plan", value: 400 },
            ]}
          />
        </section>
      </div>
    </div>
  );
}

