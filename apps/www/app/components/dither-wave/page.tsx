"use client";

import DitherWaveCards from "@helvane/ui/motion/dither-wave/examples/default";
import { type ReactNode, useState } from "react";

export default function DitherWavePage() {
  const [autoPlay, setAutoPlay] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <Control
          aria-pressed={autoPlay}
          onClick={() => {
            if (autoPlay) setResetKey((k) => k + 1);
            setAutoPlay(!autoPlay);
          }}
        >
          <span
            aria-hidden
            className={`size-1.5 rounded-full transition-[background-color] duration-200 ease-standard ${autoPlay ? "bg-accent" : "bg-fg-faint"}`}
          />
          Autoplay
        </Control>
        <Control
          onClick={() => {
            setAutoPlay(false);
            setResetKey((k) => k + 1);
          }}
        >
          Reset
        </Control>
      </div>
      <div className="grid min-h-[32rem] grid-cols-[minmax(0,1fr)] place-items-center px-4 py-10 sm:px-8">
        <DitherWaveCards autoPlay={autoPlay} resetKey={resetKey} />
      </div>
    </div>
  );
}

function Control({ children, ...props }: { children: ReactNode } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex items-center gap-2 caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96] pointer-coarse:min-h-11"
    >
      {children}
    </button>
  );
}
