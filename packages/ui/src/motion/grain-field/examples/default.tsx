"use client";

import { GrainField, type GrainFieldProps } from "@helvane/ui/motion/grain-field";

/** A launch panel with Grain Field behind it. Pass `field` to try other settings. */
export default function GrainFieldPanel({ field }: { field?: Partial<GrainFieldProps> }) {
  return (
    <GrainField
      {...field}
      className="w-full max-w-3xl rounded-overlay border border-border bg-surface shadow-card"
    >
      <div className="flex min-h-96 flex-col justify-between gap-12 p-8 sm:p-10">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
          <span className="label-mono text-fg-muted">Private beta · Cohort 3</span>
        </div>
        <div className="max-w-lg">
          <h2 className="display-2 text-fg">
            Review agents that ship with you.
            <span className="text-fg-muted"> Not around you.</span>
          </h2>
          <p className="body-5 mt-4 text-pretty text-fg-muted">
            Patch reads every pull request, runs your checks, and leaves one clear note. You stay in charge of what
            merges.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="title-4 h-10 rounded-control bg-fg px-4 text-bg transition-transform duration-150 ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-97"
          >
            Request access
          </button>
          <span className="caption-5 tabular-nums text-fg-muted">412 teams on the waitlist</span>
        </div>
      </div>
    </GrainField>
  );
}
