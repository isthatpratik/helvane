"use client";

import { DotSculpture, type DotSculptureProps } from "@helvane/ui/motion/dot-sculpture";

interface Feature {
  id: string;
  title: string;
  summary: string;
  href: string;
  shape: NonNullable<DotSculptureProps["shape"]>;
  seed: number;
}

const FEATURES: Feature[] = [
  {
    id: "cache",
    title: "Remote cache",
    summary: "Skip the work your team already did.",
    href: "#remote-cache",
    shape: "ribbon",
    seed: 3,
  },
  {
    id: "runners",
    title: "Parallel runners",
    summary: "Split one test suite across forty machines.",
    href: "#parallel-runners",
    shape: "arc",
    seed: 5,
  },
  {
    id: "flaky",
    title: "Flaky test watch",
    summary: "Quarantine tests that fail at random.",
    href: "#flaky-tests",
    shape: "wave",
    seed: 2,
  },
  {
    id: "provenance",
    title: "Signed artifacts",
    summary: "Trace every build back to its commit.",
    href: "#signed-artifacts",
    shape: "knot",
    seed: 4,
  },
];

/** The product mark: four dots, drawn in the text colour. */
function Mark() {
  return (
    <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden>
      <circle cx="3" cy="3" r="2" fill="currentColor" />
      <circle cx="9" cy="3" r="2" fill="currentColor" opacity="0.45" />
      <circle cx="3" cy="9" r="2" fill="currentColor" opacity="0.45" />
      <circle cx="9" cy="9" r="2" fill="currentColor" />
    </svg>
  );
}

export interface DotSculptureFeaturesProps {
  /** Passed to every card, for example a shared `tone` or `quality`. */
  sculpture?: Partial<DotSculptureProps>;
  /** Change this to play one sweep on every card. */
  sweepKey?: number;
}

/**
 * Four feature cards for an invented CI product. Each card draws a different shape. Hover a card to light it, or
 * tab to its link to play a sweep. The whole card is the link's hit area.
 */
export default function DotSculptureFeatures({ sculpture, sweepKey }: DotSculptureFeaturesProps) {
  return (
    // A container query, not a viewport one: four across in a wide card, two in a medium one.
    <div className="@container w-full max-w-6xl">
      <ul className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-4">
        {FEATURES.map((f, i) => (
          <li key={f.id}>
            <DotSculpture
              shape={f.shape}
              seed={f.seed}
              sweepKey={sweepKey}
              // Keep the shape between the title and the footer text, so dots never sit under words.
              area={[0.3, 0, 0.32, 0]}
              {...sculpture}
              className="aspect-3/4 rounded-card border border-border bg-surface transition-[border-color] duration-300 ease-standard has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-bg hover:border-border-strong motion-reduce:transition-none"
            >
              <div className="flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="display-3 text-balance text-fg">
                      <a
                        href={f.href}
                        className="outline-none after:absolute after:inset-0 after:rounded-card after:content-['']"
                      >
                        {f.title}
                      </a>
                    </h3>
                    <span className="label-mono pt-1.5 tabular-nums text-fg-subtle">
                      {String(i + 1).padStart(3, "0")}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="body-6 text-pretty text-fg-muted">{f.summary}</p>
                  <div className="mt-3 flex items-center gap-2 text-fg-muted">
                    <Mark />
                    <span className="caption-4">Relay CI</span>
                  </div>
                </div>
              </div>
            </DotSculpture>
          </li>
        ))}
      </ul>
    </div>
  );
}
