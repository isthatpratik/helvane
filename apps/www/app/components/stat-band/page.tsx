"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/stat-band/examples/default".
import StatBandDefault from "@helvane/ui/blocks/stat-band/examples/default";
import { useState } from "react";

export default function StatBandDefaultQA() {
  const [run, setRun] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setRun(run + 1)}>Replay count</Toggle>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-32">
        {/* A fresh key mounts the band again on the client, where "always" may count while in view. */}
        <StatBandDefault key={run} countUp={run === 0 ? "enter" : "always"} />
        <p className="body-6 max-w-md text-fg-muted">
          The band above was in view when the page loaded, so it stays still. Scroll down: the next one counts up once when it
          enters the view.
        </p>
        <div aria-hidden className="h-dvh" />
        <StatBandDefault key={`below-${run}`} label="Below the fold" />
      </div>
    </div>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
