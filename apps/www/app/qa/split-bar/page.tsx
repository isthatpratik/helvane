"use client";

import SplitBarDefault from "@helvane/ui/charts/split-bar/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function SplitBarDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Split Bar</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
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
