"use client";

import RollingCounterDefault, { nextValues, START_VALUES } from "@helvane/ui/motion/rolling-counter/examples/default";
import { RollingCounter } from "@helvane/ui/motion/rolling-counter";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Edge cases: width changes, sign flips and notation changes. */
const EDGES = [99, 100, 999, 1_000, -1, 0, 1_240_000, 98.5];

export default function RollingCounterQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [autoPlay, setAutoPlay] = useState(true);
  const [values, setValues] = useState(START_VALUES);
  const [edge, setEdge] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => setValues(nextValues), 2400);
    return () => clearInterval(id);
  }, [autoPlay]);

  const edgeValue = EDGES[edge % EDGES.length] ?? 0;

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Rolling Counter</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setAutoPlay(!autoPlay)}>{autoPlay ? "Autoplay on" : "Autoplay off"}</Toggle>
          <Toggle onClick={() => setValues(nextValues(values))}>Change value</Toggle>
        </div>
      </div>
      <div className="grid min-h-[60dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <RollingCounterDefault values={values} />
      </div>
      <section className="mx-auto flex max-w-3xl flex-wrap items-center gap-6 px-6 pb-16">
        <Toggle onClick={() => setEdge(edge + 1)}>Next edge case</Toggle>
        <div className="flex items-baseline gap-6">
          <RollingCounter value={edgeValue} format={{ signDisplay: "auto", maximumFractionDigits: 1 }} className="display-3" />
          <RollingCounter value={edgeValue} format={{ notation: "compact" }} prefix="~" className="display-3 text-fg-muted" />
        </div>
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
