"use client";

import { useEffect, useState } from "react";
import { ScrambleLabel, type ScrambleLabelProps } from "../scramble-label";

/** A deploy moving through its stages. */
export const DEPLOY_STAGES = ["Queued", "Building", "Running checks", "Promoting", "Ready"] as const;

const FACTS = [
  { label: "Deploy", value: "dpl_7Hq2xKcN4m" },
  { label: "Commit", value: "a3f91c2 fix: retry webhooks" },
  { label: "Region", value: "fra1 · iad1 · sfo1" },
];

export interface ScrambleLabelDefaultProps extends Partial<Pick<ScrambleLabelProps, "trigger" | "duration" | "glyphs">> {
  /** Which stage to show. Leave it out and the demo moves on by itself every 2 s. */
  step?: number;
}

export default function ScrambleLabelDefault({ step, trigger, duration, glyphs }: ScrambleLabelDefaultProps) {
  const [ownStep, setOwnStep] = useState(0);

  useEffect(() => {
    if (step !== undefined) return;
    const id = setInterval(() => setOwnStep((s) => s + 1), 2000);
    return () => clearInterval(id);
  }, [step]);

  const current = step ?? ownStep;
  const stage = DEPLOY_STAGES[current % DEPLOY_STAGES.length] ?? DEPLOY_STAGES[0];
  const ready = stage === "Ready";

  return (
    <article className="w-80 max-w-full rounded-card border border-border bg-surface p-5 shadow-card">
      <header className="flex items-center justify-between gap-3">
        <span className="label-mono text-fg-subtle">Production</span>
        <span className="caption-5 text-fg-subtle tabular-nums">2 min ago</span>
      </header>

      <p className="mt-4 caption-4 text-fg-muted">Status</p>
      <ScrambleLabel
        value={stage}
        trigger={trigger}
        duration={duration}
        glyphs={glyphs}
        className={ready ? "title-3 mt-1 text-accent-fg" : "title-3 mt-1 text-fg"}
      />

      <dl className="mt-5 grid gap-2 border-t border-border pt-4">
        {FACTS.map((fact) => (
          <div key={fact.label} className="flex items-baseline justify-between gap-4">
            <dt className="caption-5 shrink-0 text-fg-subtle">{fact.label}</dt>
            <dd className="min-w-0 truncate">
              <ScrambleLabel value={fact.value} trigger="hover" duration={500} className="caption-5 text-fg-muted" />
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
