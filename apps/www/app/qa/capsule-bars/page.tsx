"use client";

import CapsuleBarsDefault from "@helvane/ui/charts/capsule-bars/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function CapsuleBarsDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Capsule Bars</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
      <div className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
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
