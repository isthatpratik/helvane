"use client";

import ReasoningTraceDefault from "@helvane/ui/ai/reasoning-trace/examples/default";
import { useState } from "react";

export default function ReasoningTraceQA() {
  const [run, setRun] = useState(0);

  return (
    <div data-slot="demo">
      <div data-slot="demo-controls" className="flex flex-wrap items-center justify-end gap-2 px-4 pt-4">
        <div className="flex gap-2">
          <Toggle onClick={() => setRun(run + 1)}>Replay</Toggle>
        </div>
      </div>
      {/* Top-aligned: the trace grows downward as steps stream in. */}
      <div className="flex justify-center px-6 py-16">
        <ReasoningTraceDefault key={run} />
      </div>
    </div>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-md border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
