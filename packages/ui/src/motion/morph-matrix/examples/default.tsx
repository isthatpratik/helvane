"use client";

import { useState } from "react";
import { MorphMatrix, type MorphShapeName } from "../morph-matrix";

const PHASES: { shape: MorphShapeName; name: string; title: string; detail: string }[] = [
  { shape: "bar", name: "Queued", title: "Waiting for a runner", detail: "dpl_7Hq2xKcN4m · position 3" },
  { shape: "pill", name: "Building", title: "Compiling 412 modules", detail: "fra1 · 41 s" },
  { shape: "circle", name: "Checking", title: "Running 1,284 tests", detail: "shard 3 of 8" },
  { shape: "panel", name: "Ready", title: "Preview is ready", detail: "checkout-safari.helvane.app" },
];

export interface MorphMatrixDefaultProps {
  /** Index of the phase shown at first render, 0 to 3. */
  defaultPhase?: number;
}

/** A deploy status card. The matrix takes a new shape for each phase; the buttons let you jump between them. */
export default function MorphMatrixDefault({ defaultPhase = 1 }: MorphMatrixDefaultProps) {
  const [index, setIndex] = useState(defaultPhase);
  const phase = PHASES[index] ?? PHASES[0]!;

  return (
    <article className="grid w-96 max-w-full gap-5 rounded-card border border-border bg-surface p-5 shadow-card">
      <div className="grid place-items-center rounded-container bg-surface-raised py-6">
        <MorphMatrix shape={phase.shape} size={17} scale="lg" label={phase.name} />
      </div>

      {/* Both lines are one line tall and truncate, so the card keeps its height in every phase. */}
      <div className="min-w-0" aria-live="polite">
        <p className="title-4 truncate text-fg">{phase.title}</p>
        <p className="caption-5 truncate font-mono text-fg-subtle">{phase.detail}</p>
      </div>

      <div role="group" aria-label="Deploy phase" className="grid grid-cols-4 gap-1.5 border-t border-border pt-4">
        {PHASES.map((p, i) => (
          <button
            key={p.shape}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="caption-4 rounded-control border border-border px-1 py-1.5 text-fg-muted outline-none transition-[background-color,color,border-color,scale] duration-200 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-border-strong aria-pressed:bg-surface-raised aria-pressed:text-fg pointer-coarse:py-3"
          >
            {p.name}
          </button>
        ))}
      </div>
    </article>
  );
}
