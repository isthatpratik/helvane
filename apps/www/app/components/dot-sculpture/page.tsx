"use client";

import { DotSculpture, type DotSculptureTone } from "@helvane/ui/motion/dot-sculpture";
import DotSculptureFeatures from "@helvane/ui/motion/dot-sculpture/examples/default";
import { useState } from "react";

const TONES: { tone: DotSculptureTone; label: string; note: string }[] = [
  { tone: "spectrum", label: "Spectrum", note: "Accent and the chart ramp" },
  { tone: "accent", label: "Accent", note: "The accent only" },
  { tone: "ink", label: "Ink", note: "Brighter ink, no colour" },
];

export default function DotSculpturePage() {
  const [sweep, setSweep] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <button
          type="button"
          onClick={() => setSweep(sweep + 1)}
          className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted outline-none transition-[color,scale] duration-200 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] pointer-coarse:min-h-11"
        >
          Play sweep
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] place-items-center px-4 py-12 sm:px-6">
        <DotSculptureFeatures sweepKey={sweep} />
      </div>

      <section aria-labelledby="dot-sculpture-tones" className="px-4 pb-12 sm:px-6">
        <h2 id="dot-sculpture-tones" className="title-4 mb-4 text-fg">
          Tones
        </h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-3">
          {TONES.map((t) => (
            <figure key={t.tone} className="flex flex-col gap-2">
              <figcaption className="label-mono text-fg-subtle">{t.label}</figcaption>
              <DotSculpture
                shape="ribbon"
                seed={7}
                tone={t.tone}
                sweepKey={sweep}
                area={[0.06, 0, 0.06, 0]}
                className="aspect-4/3 rounded-card border border-border bg-surface"
              />
              <p className="caption-5 text-fg-muted">{t.note}</p>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
