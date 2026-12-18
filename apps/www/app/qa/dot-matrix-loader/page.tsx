"use client";

import type { DotPattern, DotPatternName } from "@helvane/ui/motion/dot-matrix-loader";
import DotMatrixLoaderDefault from "@helvane/ui/motion/dot-matrix-loader/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

/** A custom pattern: a checkerboard that flips, to prove the function API works. */
const checker: DotPattern = (x, y, t) => (((x + y) % 2 === 0) === Math.floor(t * 1.5) % 2 > 0 ? 1 : 0.1);

const PATTERNS: { name: string; pattern: DotPatternName | DotPattern }[] = [
  { name: "thinking", pattern: "thinking" },
  { name: "sweep", pattern: "sweep" },
  { name: "pulse", pattern: "pulse" },
  { name: "spiral", pattern: "spiral" },
  { name: "scan", pattern: "scan" },
  { name: "custom", pattern: checker },
];
const SIZES = [3, 4, 5, 6, 7];
const SPEEDS = [0.5, 1, 2];

export default function DotMatrixLoaderQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [pattern, setPattern] = useState(0);
  const [size, setSize] = useState(5);
  const [speed, setSpeed] = useState(1);
  const current = PATTERNS[pattern] ?? PATTERNS[0];

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Dot Matrix Loader</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1)}>Speed {speed}×</Toggle>
        </div>
      </div>
      <Picker label="Pattern" options={PATTERNS.map((p) => p.name)} selected={pattern} onSelect={setPattern} />
      <Picker label="Size" options={SIZES.map((s) => `${s} × ${s}`)} selected={SIZES.indexOf(size)} onSelect={(i) => setSize(SIZES[i] ?? 5)} />
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <DotMatrixLoaderDefault pattern={current?.pattern} size={size} speed={speed} />
      </div>
    </main>
  );
}

function Picker({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="mx-auto mt-4 flex max-w-3xl flex-wrap gap-2 px-6" role="tablist" aria-label={label}>
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          role="tab"
          aria-selected={i === selected}
          onClick={() => onSelect(i)}
          className="caption-4 rounded-control border border-border px-3 py-2 font-mono text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96] aria-selected:bg-surface aria-selected:text-fg"
        >
          {option}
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
