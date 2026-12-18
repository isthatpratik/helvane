"use client";

import type { RouteGridQuality } from "@helvane/ui/motion/route-grid";
import RouteGridPanel from "@helvane/ui/motion/route-grid/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";
const QUALITIES: RouteGridQuality[] = ["low", "medium", "high"];

export default function RouteGridQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [quality, setQuality] = useState<RouteGridQuality>("medium");
  const [paused, setPaused] = useState(false);
  const [seed, setSeed] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [density, setDensity] = useState(6);
  const [pitch, setPitch] = useState(24);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Route Grid</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setPaused(!paused)}>{paused ? "Paused" : "Running"}</Toggle>
          <Toggle onClick={() => setSpeed(speed === 1 ? 4 : 1)}>{speed === 1 ? "Speed 1×" : "Speed 4×"}</Toggle>
          <Toggle onClick={() => setSeed(seed + 1)}>Seed {seed}</Toggle>
          <Toggle onClick={() => setDensity(density === 6 ? 14 : density === 14 ? 2 : 6)}>Pulses {density}</Toggle>
          <Toggle onClick={() => setPitch(pitch === 24 ? 16 : pitch === 16 ? 32 : 24)}>Pitch {pitch}</Toggle>
        </div>
      </div>
      <Tabs label="Quality" items={QUALITIES} value={quality} onChange={setQuality} />
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <RouteGridPanel grid={{ quality, paused, seed, speed, density, pitch }} />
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
