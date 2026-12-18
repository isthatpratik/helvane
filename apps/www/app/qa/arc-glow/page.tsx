"use client";

// Relative imports until the package exports exist.
import ArcGlowDefault from "@helvane/ui/motion/arc-glow/examples/default";
import { ArcGlow, type ArcGlowQuality } from "@helvane/ui/motion/arc-glow";
import { useState } from "react";

type Theme = "light" | "dark";

const QUALITIES: ArcGlowQuality[] = ["medium", "high", "low"];

export default function ArcGlowQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [paused, setPaused] = useState(false);
  const [q, setQ] = useState(0);
  const quality = QUALITIES[q % QUALITIES.length] ?? "medium";

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Arc Glow</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setPaused(!paused)}>{paused ? "Paused" : "Playing"}</Toggle>
          <Toggle onClick={() => setQ(q + 1)}>Quality: {quality}</Toggle>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-10">
        <ArcGlowDefault paused={paused} quality={quality} />
      </div>
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-16 sm:grid-cols-2">
        <ArcGlow
          color="var(--hv-tone-info-fg)"
          apex={0.3}
          paused={paused}
          quality={quality}
          className="grid h-56 place-items-end rounded-card border border-border bg-surface p-5"
        >
          <p className="label-mono w-full text-fg-subtle">Info tone · apex 0.3</p>
        </ArcGlow>
        <ArcGlow
          speed={3}
          intensity={0.5}
          paused={paused}
          quality={quality}
          className="grid h-56 place-items-end rounded-card border border-border bg-surface p-5"
        >
          <p className="label-mono w-full text-fg-subtle">Speed 3 · intensity 0.5</p>
        </ArcGlow>
      </section>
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
