"use client";

import type { GrainFieldQuality } from "@helvane/ui/motion/grain-field";
import GrainFieldPanel from "@helvane/ui/motion/grain-field/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";
const QUALITIES: GrainFieldQuality[] = ["low", "medium", "high"];

export default function GrainFieldQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [quality, setQuality] = useState<GrainFieldQuality>("medium");
  const [paused, setPaused] = useState(false);
  const [seed, setSeed] = useState(1);
  const [speed, setSpeed] = useState(1);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Grain Field</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setPaused(!paused)}>{paused ? "Paused" : "Running"}</Toggle>
          <Toggle onClick={() => setSpeed(speed === 1 ? 4 : 1)}>{speed === 1 ? "Speed 1×" : "Speed 4×"}</Toggle>
          <Toggle onClick={() => setSeed(seed + 1)}>Seed {seed}</Toggle>
        </div>
      </div>
      <Tabs label="Quality" items={QUALITIES} value={quality} onChange={setQuality} />
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <GrainFieldPanel field={{ quality, paused, seed, speed }} />
      </div>
    </main>
  );
}

function Tabs<T extends string>({ label, items, value, onChange }: { label: string; items: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mx-auto mt-6 flex max-w-3xl flex-wrap gap-2 px-6" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={item === value}
          onClick={() => onChange(item)}
          className="caption-4 rounded-control border border-border px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] aria-selected:bg-surface aria-selected:text-fg"
        >
          {item}
        </button>
      ))}
    </div>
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
