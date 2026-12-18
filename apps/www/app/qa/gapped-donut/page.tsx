"use client";

import GappedDonutDefault from "@helvane/ui/charts/gapped-donut/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function GappedDonutDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <h1 className="title-4">Gapped Donut</h1>
        <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
      </div>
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
